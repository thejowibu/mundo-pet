import dayjs from "dayjs"
import { api } from "./api.js"

// Seleciona as listas do HTML
const morningList = document.getElementById("period-morning")
const afternoonList = document.getElementById("period-afternoon")
const nightList = document.getElementById("period-night")

export function renderSchedules({ schedules, selectedDate }) {
  // 1. Limpa as listas antes de renderizar
  morningList.innerHTML = ""
  afternoonList.innerHTML = ""
  nightList.innerHTML = ""

  // 2. Filtra os agendamentos pelo dia selecionado no input
  const dailySchedules = schedules.filter((schedule) => 
    dayjs(schedule.date).isSame(selectedDate, 'day')
  )

  // 3. Ordena por horário (crescente)
  dailySchedules.sort((a, b) => {
    // Truque simples para comparar strings de hora "09:00" vs "14:00"
    return a.time.localeCompare(b.time)
  })

  // 4. Percorre cada agendamento e cria o HTML
  dailySchedules.forEach((schedule) => {
    const item = document.createElement("li")
    // Adiciona ID ao elemento para facilitar manipulação se necessário
    item.dataset.id = schedule.id 

    item.innerHTML = `
      <div class="item-info">
        <strong>${schedule.time}</strong>
        <span class="item-pet">${schedule.pet}</span>
        <span class="item-client">/ ${schedule.tutor}</span>
      </div>
      <div class="item-service">${schedule.service}</div>
      <button class="remove-btn">Remover agendamento</button>
    `

    // Adiciona evento de remover
    const removeBtn = item.querySelector(".remove-btn")
    removeBtn.onclick = async () => {
      const confirmDelete = confirm(`Deseja cancelar o agendamento de ${schedule.pet}?`)
      if (confirmDelete) {
        await api.deleteSchedule(schedule.id)
        // Remove o item da tela visualmente sem precisar recarregar tudo (opcional)
        item.remove() 
      }
    }

    // 5. Lógica para decidir em qual coluna colocar
    const hour = parseInt(schedule.time.split(":")[0])

    if (hour <= 12) {
      morningList.appendChild(item)
    } else if (hour > 12 && hour <= 18) {
      afternoonList.appendChild(item)
    } else {
      nightList.appendChild(item)
    }
  })
}