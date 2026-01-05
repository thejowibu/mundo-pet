import { api } from "./api.js"
import { renderSchedules } from "./schedule.js"
import dayjs from "dayjs"

// Elementos do DOM
const form = document.getElementById("form-schedule")
const dateInput = document.getElementById("date") // Filtro principal
const modalWrapper = document.getElementById("modal-wrapper")
const openModalBtn = document.getElementById("new-schedule-btn")
const closeModalBtn = document.getElementById("close-modal")

// Elementos do Formulário do Modal
const inputDate = document.getElementById("schedule-date")
const inputTime = document.getElementById("schedule-time") // O Select de horas

// Define data atual como padrão
const today = dayjs().format("YYYY-MM-DD")

// Configurações iniciais dos inputs
dateInput.value = today
dateInput.min = today
inputDate.value = today
inputDate.min = today

// Horários de funcionamento (09h às 20h)
// Você pode adicionar ou remover horas aqui
const openingHours = [
  "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", 
  "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"
]

// --- Funções Auxiliares ---

// Carrega os agendamentos na tela principal
async function loadSchedules() {
  const schedules = await api.fetchSchedules()
  renderSchedules({ schedules, selectedDate: dateInput.value })
}

// Lógica Inteligente de Horários Disponíveis
async function loadAvailableHours() {
  // 1. Busca todos os agendamentos existentes
  const schedules = await api.fetchSchedules()
  
  // 2. Pega a data selecionada no modal
  const selectedDate = inputDate.value
  
  // 3. Descobre quais horários JÁ estão ocupados nesse dia
  const busyHours = schedules
    .filter((schedule) => schedule.date === selectedDate)
    .map((schedule) => schedule.time)

  // 4. Verifica se o dia selecionado é HOJE
  const isToday = dayjs(selectedDate).isSame(dayjs(), 'day')
  const currentHour = dayjs().hour()

  // 5. Limpa o select atual
  inputTime.innerHTML = '<option value="" disabled selected>Selecionar horário</option>'

  // 6. Filtra e renderiza as opções
  openingHours.forEach((hour) => {
    const [hourInt] = hour.split(":").map(Number) // Pega apenas a hora (ex: "09" vira 9)

    // Regra A: Se for hoje, o horário deve ser MAIOR que a hora atual
    const isPast = isToday && hourInt <= currentHour
    
    // Regra B: O horário não pode estar na lista de ocupados
    const isBusy = busyHours.includes(hour)

    // Se NÃO for passado e NÃO estiver ocupado, adiciona a opção
    if (!isPast && !isBusy) {
      const option = document.createElement("option")
      option.value = hour
      option.textContent = hour
      inputTime.appendChild(option)
    }
  })
}

// --- Eventos ---

// Ao abrir o modal, carrega as horas disponíveis
openModalBtn.onclick = () => {
  loadAvailableHours()
  modalWrapper.classList.remove("hidden")
}

closeModalBtn.onclick = () => modalWrapper.classList.add("hidden")

// Ao mudar a data DENTRO do modal, recalcula as horas
inputDate.onchange = () => {
  inputTime.value = "" // Reseta a seleção anterior
  loadAvailableHours()
}

// Ao mudar a data no FILTRO principal, recarrega a lista
dateInput.onchange = () => loadSchedules()

// --- Submit do Formulário ---

form.onsubmit = async (event) => {
  event.preventDefault()

  const formData = new FormData(form)
  
  const newSchedule = {
    id: new Date().getTime().toString(),
    tutor: formData.get("tutor"),
    pet: formData.get("pet"),
    phone: formData.get("phone"),
    service: formData.get("service"),
    date: formData.get("schedule-date"),
    time: formData.get("schedule-time"),
    created_at: new Date().toISOString(),
  }

  // Criar Agendamento
  await api.createSchedule(newSchedule)

  // Feedback e Limpeza
  form.reset()
  inputDate.value = today // Volta a data para hoje
  modalWrapper.classList.add("hidden")
  
  // Recarrega a agenda principal se estivermos vendo a mesma data
  if (dateInput.value === newSchedule.date) {
    await loadSchedules()
  } else {
    // Opcional: muda o filtro para a data do novo agendamento
    dateInput.value = newSchedule.date
    await loadSchedules()
  }
}

// Máscara de Telefone
const phoneInput = document.getElementById("phone")
phoneInput.oninput = (e) => {
  let value = e.target.value.replace(/\D/g, "")
  value = value.replace(/^(\d{2})(\d)/g, "($1) $2")
  value = value.replace(/(\d)(\d{4})$/, "$1-$2")
  e.target.value = value
}

export { loadSchedules }