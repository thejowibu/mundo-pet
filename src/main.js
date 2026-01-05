"use strict"

// CSS
import "./styles/index.css"

// JS
import { loadSchedules } from "./js/form.js"
import { dbInit } from "./js/db-init.js"

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Tenta inicializar o banco com dados de hoje
  const dataWasCreated = await dbInit()

  // 2. Se dados foram criados, recarrega a lista para mostrá-los
  if (dataWasCreated) {
    await loadSchedules()
  } else {
    // Se não precisou criar (já existiam), carrega normalmente
    loadSchedules()
  }
})