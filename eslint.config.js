import pluginVue from 'eslint-plugin-vue'
import {
    withVueTs,
    vueTsConfigs,
} from '@vue/eslint-config-typescript'

export default withVueTs(
    // Reglas indispensables para prevenir errores en Vue 3
    pluginVue.configs['flat/essential'],

    // Reglas recomendadas para TypeScript
    vueTsConfigs.recommended,

    // Archivos que ESLint no debe revisar
    {
        ignores: [
            'dist/**',
            'node_modules/**',
            'coverage/**',
            'public/**',
        ],
    },

    // Reglas personalizadas
    {
        rules: {
            // Permitir temporalmente console.log
            'no-console': 'warn',

            // Advertir cuando se usa any
            '@typescript-eslint/no-explicit-any': 'warn',

            // Error si declaras algo y no lo utilizas
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                },
            ],

            // Permitir nombres de componentes de una sola palabra
            'vue/multi-word-component-names': 'off',
        },
    },
)