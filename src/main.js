"use strict"

// Importação do CSS (O Webpack cuida disso)
import "./styles/index.css"

// Importação da lógica inicial
import { loadSchedules } from "./js/form.js"

// Quando o HTML terminar de carregar, executa o loadSchedules
document.addEventListener("DOMContentLoaded", () => {
  loadSchedules()
})