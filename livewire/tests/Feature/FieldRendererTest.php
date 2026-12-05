<?php

// The engine's default field types (database/seeders/FieldTypeSeeder.php).
dataset('engine field types', [
    ['text', 'text-input', 'type="text"'],
    ['email', 'email-input', 'type="email"'],
    ['number', 'number-input', 'type="number"'],
    ['textarea', 'textarea-input', '<textarea'],
    ['select', 'select-input', '<select'],
    ['checkbox', 'checkbox-input', 'type="checkbox"'],
    ['radio', 'radio-input', 'type="radio"'],
    ['date', 'date-input', 'type="date"'],
    ['file', 'file-input', 'type="file"'],
    ['heading', 'heading-display', '<h3'],
    ['paragraph', 'paragraph-display', '<p'],
]);

test('it renders the field type', function (string $name, string $component, string $marker) {
    $html = view('flowform-starter::components.field-renderer', [
        'field' => [
            'code' => "f_{$name}", 'label' => "Label {$name}", 'placeholder' => null, 'description' => null,
            'field_type' => ['name' => $name, 'component' => $component],
            'options' => [['label' => 'One', 'value' => "it's", 'order' => 1]],
        ],
        'value' => '',
        'isRequired' => false,
    ])->render();

    expect($html)->toContain($marker)->toContain("Label {$name}");
})->with('engine field types');

test('option values are JSON-encoded inside wire:click', function () {
    $html = view('flowform-starter::components.field-renderer', [
        'field' => [
            'code' => 'pick', 'label' => 'Pick', 'placeholder' => null, 'description' => null,
            'field_type' => ['name' => 'radio', 'component' => 'radio-input'],
            'options' => [['label' => 'Quote', 'value' => "x'); alert(1); ('", 'order' => 1]],
        ],
        'value' => '',
        'isRequired' => false,
    ])->render();

    $hexApos = substr(json_encode("'", JSON_HEX_APOS), 1, -1);

    expect($html)->toContain("x{$hexApos}); alert(1)");
});
