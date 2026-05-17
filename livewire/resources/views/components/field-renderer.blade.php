@props(['field', 'value', 'isRequired'])

@php
    $component = $field['field_type']['component'] ?? 'text-input';
@endphp

<div class="space-y-1">
    @if($component === 'heading-display')
        <h3 class="text-lg font-semibold text-gray-900">{{ $field['label'] }}</h3>

    @elseif($component === 'paragraph-display')
        <p class="text-gray-600">{{ $field['description'] ?? $field['label'] }}</p>

    @elseif($component === 'textarea-input')
        <label for="{{ $field['code'] }}" class="block text-sm font-medium text-gray-700">
            {{ $field['label'] }}
            @if($isRequired)<span class="text-red-500">*</span>@endif
        </label>
        <textarea
            id="{{ $field['code'] }}"
            placeholder="{{ $field['placeholder'] ?? '' }}"
            wire:model.live="values.{{ $field['code'] }}"
            @if($isRequired) required @endif
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        >{{ $value }}</textarea>

    @elseif($component === 'select-input')
        <label for="{{ $field['code'] }}" class="block text-sm font-medium text-gray-700">
            {{ $field['label'] }}
            @if($isRequired)<span class="text-red-500">*</span>@endif
        </label>
        <select
            id="{{ $field['code'] }}"
            wire:model.live="values.{{ $field['code'] }}"
            @if($isRequired) required @endif
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        >
            <option value="">Select...</option>
            @foreach($field['options'] as $opt)
                <option value="{{ $opt['value'] }}">{{ $opt['label'] }}</option>
            @endforeach
        </select>

    @elseif($component === 'checkbox-input')
        <div class="flex items-center gap-2">
            <input
                type="checkbox"
                id="{{ $field['code'] }}"
                value="1"
                @if($value === '1') checked @endif
                wire:click="setValue('{{ $field['code'] }}', $event.target.checked ? '1' : '0')"
                class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label for="{{ $field['code'] }}" class="text-sm text-gray-700">
                {{ $field['label'] }}
                @if($isRequired)<span class="text-red-500">*</span>@endif
            </label>
        </div>

    @elseif($component === 'radio-input')
        <label class="block text-sm font-medium text-gray-700">
            {{ $field['label'] }}
            @if($isRequired)<span class="text-red-500">*</span>@endif
        </label>
        <div class="mt-1 space-y-2">
            @foreach($field['options'] as $opt)
                <div class="flex items-center gap-2">
                    <input
                        type="radio"
                        name="{{ $field['code'] }}"
                        id="{{ $field['code'] }}_{{ $opt['value'] }}"
                        value="{{ $opt['value'] }}"
                        @if($value === $opt['value']) checked @endif
                        wire:click="setValue('{{ $field['code'] }}', '{{ $opt['value'] }}')"
                        class="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label for="{{ $field['code'] }}_{{ $opt['value'] }}" class="text-sm text-gray-700">{{ $opt['label'] }}</label>
                </div>
            @endforeach
        </div>

    @else
        <label for="{{ $field['code'] }}" class="block text-sm font-medium text-gray-700">
            {{ $field['label'] }}
            @if($isRequired)<span class="text-red-500">*</span>@endif
        </label>
        <input
            type="{{ $component === 'date-input' ? 'date' : ($component === 'email-input' ? 'email' : ($component === 'number-input' ? 'number' : ($component === 'file-input' ? 'file' : 'text'))) }}"
            id="{{ $field['code'] }}"
            value="{{ $value }}"
            placeholder="{{ $field['placeholder'] ?? '' }}"
            wire:model.live="values.{{ $field['code'] }}"
            @if($isRequired) required @endif
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        />
    @endif

    @if($field['description'] && $component !== 'paragraph-display')
        <p class="text-xs text-gray-500">{{ $field['description'] }}</p>
    @endif
</div>
