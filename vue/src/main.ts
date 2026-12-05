import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import FormList from './components/FormList.vue'
import RoutedForm from './components/RoutedForm.vue'
import { FlowFormClient } from './lib/flowform'
import './style.css'

// No token: browser code must never hold an API token, so the client uses the guest routes.
const client = new FlowFormClient(import.meta.env.VITE_FLOWFORM_URL || 'http://localhost:8000')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: FormList, props: { client } },
    { path: '/forms/:uuid', component: RoutedForm, props: { client } },
  ],
})

createApp(App).use(router).mount('#app')
