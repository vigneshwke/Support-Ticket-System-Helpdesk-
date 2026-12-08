import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        register: resolve(__dirname, 'register.html'),
        dashboard: resolve(__dirname, 'pages/dashboard.html'),
        tickets: resolve(__dirname, 'pages/tickets.html'),
        createTicket: resolve(__dirname, 'pages/create-ticket.html'),
        ticketDetails: resolve(__dirname, 'pages/ticket-details.html'),
        assignment: resolve(__dirname, 'pages/assignment.html'),
        knowledgeBase: resolve(__dirname, 'pages/knowledge-base.html'),
        agents: resolve(__dirname, 'pages/agents.html'),
        reports: resolve(__dirname, 'pages/reports.html'),
        users: resolve(__dirname, 'pages/users.html'),
      },
    },
  },
});
