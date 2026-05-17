import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import FormList from './components/FormList.vue'
import FormRenderer from './components/FormRenderer.vue'
import { FlowFormClient } from './lib/flowform'
import './style.css'

const client = new FlowFormClient(
  import.meta.env.VITE_FLOWFORM_URL || 'http://localhost:8000',
  import.meta.env.VITE_FLOWFORM_TOKEN || undefined,
)

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: FormList, props: { client } },
    { path: '/forms/:uuid', component: FormRenderer, props: { client } },
  ],
})

createApp(App).use(router).mount('#app')
