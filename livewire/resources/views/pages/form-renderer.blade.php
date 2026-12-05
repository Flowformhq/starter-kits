<div>
    @if($loading)
        <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    @elseif($error)
        <div class="rounded-md bg-red-50 p-4">
            <p class="text-sm text-red-700">{{ $error }}</p>
        </div>
    @elseif($completed)
        <div class="text-center py-12">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
            </div>
            <h2 class="mt-4 text-xl font-semibold text-gray-900">Form submitted!</h2>
            <p class="mt-2 text-gray-600">Thank you for your response.</p>
        </div>
    @elseif($this->currentStep)
        <div class="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">{{ $schema['data']['name'] }}</h1>
                @if($schema['data']['description'])
                    <p class="mt-1 text-gray-600">{{ $schema['data']['description'] }}</p>
                @endif
            </div>

            <div class="flex items-center gap-2 text-sm text-gray-500">
                <span>Step {{ $this->currentStep['step_number'] }} of {{ count($schema['data']['steps']) }}</span>
                <div class="flex-1 h-2 rounded-full bg-gray-200">
                    <div class="h-2 rounded-full bg-indigo-600 transition-all" style="width: {{ $this->progress }}%"></div>
                </div>
                <span>{{ round($this->progress) }}%</span>
            </div>

            <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                <div>
                    <h2 class="text-lg font-semibold text-gray-900">{{ $this->currentStep['title'] }}</h2>
                    @if($this->currentStep['description'])
                        <p class="text-sm text-gray-600">{{ $this->currentStep['description'] }}</p>
                    @endif
                </div>

                @foreach($this->currentStep['fields'] as $field)
                    @php
                        $fs = $fieldStates[$field['code']] ?? null;
                        $isVisible = !$fs || $fs['is_visible'];
                        $isRequired = $fs ? $fs['is_required'] : $field['is_required'];
                    @endphp

                    @if($isVisible)
                        @include('flowform-starter::components.field-renderer', [
                            'field' => $field,
                            'value' => $values[$field['code']] ?? '',
                            'isRequired' => $isRequired,
                        ])
                    @endif
                @endforeach

                @if($actionError)
                    <div class="rounded-md bg-red-50 p-3" role="alert">
                        <p class="text-sm text-red-700">{{ $actionError }}</p>
                    </div>
                @endif

                <div class="flex justify-between pt-4 border-t border-gray-100">
                    @if($this->currentStep['step_number'] > 1)
                        <button
                            wire:click="prevStep"
                            class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Previous
                        </button>
                    @else
                        <div></div>
                    @endif

                    @if($this->isLastStep)
                        <button
                            wire:click="submitForm"
                            class="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                        >
                            Submit
                        </button>
                    @else
                        <button
                            wire:click="nextStep"
                            class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Next
                        </button>
                    @endif
                </div>
            </div>
        </div>
    @endif
</div>
