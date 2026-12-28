<?php

// #296: checks the cases the tests wrote (see cases.ts) with sabre/vobject, an iCalendar
// implementation independent of ts-ics. For every case:
//   1. the generated calendar passes sabre's validator (cardinality of every property,
//      required properties, value formats) wherever the input does;
//   2. sabre reads the same values and parameters from the generated calendar as from the
//      input, unless the case names a known deviation, which must then still differ.
//
// Usage: php validate.php <cases dir>

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Sabre\VObject\Component;
use Sabre\VObject\DateTimeParser;
use Sabre\VObject\Property;
use Sabre\VObject\Reader;

/** Seconds of an ISO 8601 duration, so `PT1H0M0S` and `PT1H` compare equal. */
function seconds(string $duration): int
{
    $interval = DateTimeParser::parseDuration($duration);

    return (new DateTimeImmutable('@0'))->add($interval)->getTimestamp();
}

function sortKeys(mixed $value): mixed
{
    if (!is_array($value)) {
        return $value;
    }
    if (!array_is_list($value)) {
        ksort($value);
    }

    return array_map('sortKeys', $value);
}

/** Every value of a property line in one form, with its parameters and value type. */
function readProperty(Property $property): array
{
    [, $parameters, $type] = $data = $property->jsonSerialize();
    $parameters = sortKeys((array) $parameters);

    return array_map(
        static function (mixed $value) use ($parameters, $type): array {
            if ('duration' === $type && is_string($value)) {
                $value = seconds($value);
            } elseif ('period' === $type && is_array($value) && str_contains($value[1], 'P')) {
                $value = [$value[0], seconds($value[1])];
            } else {
                $value = sortKeys($value);
            }

            return ['parameters' => $parameters, 'type' => $type, 'value' => $value];
        },
        array_slice($data, 3),
    );
}

function readProperties(Component $component, string $name): array
{
    return array_merge(...array_map('readProperty', $component->select($name)), ...[[]]);
}

/** A component with its properties by name, as their order carries no meaning (RFC 5545 §3.6). */
function readComponent(Component $component, array $skip = []): array
{
    $names = [];
    foreach ($component->children() as $child) {
        if ($child instanceof Property && !in_array($child->name, $skip, true)) {
            $names[$child->name] = true;
        }
    }
    ksort($names);

    $properties = [];
    foreach (array_keys($names) as $name) {
        $properties[$name] = readProperties($component, $name);
    }

    return [
        'name' => $component->name,
        'properties' => $properties,
        'components' => array_map('readComponent', $component->getComponents()),
    ];
}

/** The first component of that name, depth first. */
function findComponent(Component $component, string $name): ?Component
{
    if ($component->name === $name) {
        return $component;
    }
    foreach ($component->getComponents() as $child) {
        $found = findComponent($child, $name);
        if (null !== $found) {
            return $found;
        }
    }

    return null;
}

/** The validator's warnings and errors (level 2 and 3; level 1 is a repair, which is off). */
function problems(Component $calendar): array
{
    return array_values(array_unique(array_map(
        static fn (array $message): string => $message['message'],
        array_filter($calendar->validate(), static fn (array $message): bool => $message['level'] >= 2),
    )));
}

function compare(array $case, Component $input, Component $generated): ?string
{
    $component = $case['component'];
    $from = findComponent($input, $component);
    $to = findComponent($generated, $component);
    if (null === $from || null === $to) {
        return "no $component";
    }

    if (isset($case['property'])) {
        $expected = readProperties($from, $case['property']);
        $actual = readProperties($to, $case['property']);
    } else {
        $added = array_values(array_filter(
            $case['added'] ?? [],
            static fn (string $name): bool => !isset($from->$name),
        ));
        $expected = readComponent($from);
        $actual = readComponent($to, $added);
    }

    if ($expected == $actual) {
        return null;
    }

    return "input:     " . json_encode($expected, JSON_UNESCAPED_SLASHES) . "\n"
        . "    generated: " . json_encode($actual, JSON_UNESCAPED_SLASHES);
}

$dir = $argv[1] ?? null;
if (null === $dir || !is_dir($dir)) {
    fwrite(STDERR, "Usage: php validate.php <cases dir>\n");
    exit(2);
}

$files = glob("$dir/*.json");
$failures = [];
$deviations = 0;

foreach ($files as $file) {
    $case = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
    $label = $case['test'] . (isset($case['property']) ? " [{$case['property']}]" : '');

    try {
        $input = Reader::read($case['input']);
        $generated = Reader::read($case['generated']);
    } catch (Throwable $error) {
        $failures[] = "$label\n    sabre cannot read it: {$error->getMessage()}";
        continue;
    }

    $new = array_diff(problems($generated), problems($input));
    if ([] !== $new) {
        $failures[] = "$label\n    invalid: " . implode("\n    invalid: ", $new)
            . "\n    generated:\n" . $case['generated'];
    }

    $difference = compare($case, $input, $generated);
    if (isset($case['differs'])) {
        ++$deviations;
        if (null === $difference) {
            $failures[] = "$label\n    known deviation fixed ({$case['differs']}): remove it from KNOWN_DEVIATIONS";
        }
    } elseif (null !== $difference) {
        $failures[] = "$label\n    sabre reads different values\n    $difference";
    }
}

foreach ($failures as $failure) {
    echo "FAIL $failure\n\n";
}

printf(
    "sabre/vobject: %d cases, %d failed, %d known deviations\n",
    count($files),
    count($failures),
    $deviations,
);

exit([] === $failures && [] !== $files ? 0 : 1);
