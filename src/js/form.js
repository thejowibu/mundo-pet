import { api } from "./api.js"
import { renderSchedules } from "./schedule.js"
import dayjs from "dayjs"

// Elementos do DOM
const form = document.getElementById("form-schedule")
const dateInput = document.getElementById("date") // Input de data do cabeçalho (filtro)
const modalWrapper = document.getElementById("modal-wrapper")
const openModalBtn = document.getElementById("new-schedule-btn")
const closeModalBtn = document.getElementById("close-modal")

// Elementos do Formulário do Modal
const inputDate = document.getElementById("schedule-date")
const inputTime = document.getElementById("schedule-time")

// Define data atual como padrão
const today = dayjs().format("YYYY-MM-DD")

// Inicia os inputs de data com o dia de hoje
dateInput.value = today
dateInput.min = today
inputDate.value = today
inputDate.min = today

// --- Funções Auxiliares ---

// Carrega os dados da API e atualiza a tela
async function loadSchedules() {
  const schedules = await api.fetchSchedules()
  renderSchedules({ schedules, selectedDate: dateInput.value })
  return schedules // Retorna para usarmos na validação
}

// Abre/Fecha Modal
openModalBtn.onclick = () => modalWrapper.classList.remove("hidden")
closeModalBtn.onclick = () => modalWrapper.classList.add("hidden")

// Ao mudar a data no filtro principal, recarrega a lista
dateInput.onchange = () => loadSchedules()

// --- Submit do Formulário ---

form.onsubmit = async (event) => {
  event.preventDefault()

  // 1. Captura os dados do formulário
  const formData = new FormData(form)
  
  const newSchedule = {
    id: new Date().getTime().toString(), // Gera um ID único baseado no tempo
    tutor: formData.get("tutor"),
    pet: formData.get("pet"),
    phone: formData.get("phone"),
    service: formData.get("service"),
    date: formData.get("schedule-date"),
    time: formData.get("schedule-time"),
  }

  // 2. Validação de Conflito de Horário
  // Busca a lista atualizada para comparar
  const currentSchedules = await api.fetchSchedules()
  
  const hasConflict = currentSchedules.some((schedule) => {
    return (
      schedule.date === newSchedule.date && 
      schedule.time === newSchedule.time
    )
  })

  if (hasConflict) {
    alert("⚠️ Já existe um agendamento para este dia e horário! Por favor, escolha outro.")
    return // Para a execução aqui
  }

  // 3. Se passou na validação, salva na API
  await api.createSchedule(newSchedule)

  // 4. Limpeza e Atualização
  form.reset() // Limpa os campos
  
  // Restaura a data do formulário para hoje (opcional)
  inputDate.value = today 
  
  modalWrapper.classList.add("hidden") // Fecha modal
  
  // Se o agendamento foi feito para a data que o usuário está vendo agora, recarrega
  if (dateInput.value === newSchedule.date) {
    await loadSchedules()
  } else {
    // Se agendou para outro dia, pergunta se quer ir para lá
    if(confirm("Agendamento criado! Deseja visualizar a data do agendamento?")){
        dateInput.value = newSchedule.date
        loadSchedules()
    }
  }
}

// Máscara simples para Telefone (UX extra)
const phoneInput = document.getElementById("phone")
phoneInput.oninput = (e) => {
  let value = e.target.value.replace(/\D/g, "")
  value = value.replace(/^(\d{2})(\d)/g, "($1) $2")
  value = value.replace(/(\d)(\d{4})$/, "$1-$2")
  e.target.value = value
}

// Exporta o load para usar no main
export { loadSchedules }