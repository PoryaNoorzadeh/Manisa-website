import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',use:{baseURL:'http://127.0.0.1:4173'},webServer:{command:'npx --yes serve out -l 4173',url:'http://127.0.0.1:4173',timeout:120000}});
