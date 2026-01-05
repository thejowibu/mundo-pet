const baseURL = "http://localhost:3333"

export const api = {
  // Busca todos os agendamentos
  fetchSchedules: async () => {
    try {
      const response = await fetch(`${baseURL}/schedules`)
      return await response.json()
    } catch (error) {
      console.error(error)
      alert("Não foi possível buscar os agendamentos.")
    }
  },

  // Cria um novo agendamento
  createSchedule: async (data) => {
    try {
      await fetch(`${baseURL}/schedules`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
    } catch (error) {
      console.error(error)
      alert("Não foi possível criar o agendamento.")
    }
  },

  // Remove um agendamento pelo ID
  deleteSchedule: async (id) => {
    try {
      await fetch(`${baseURL}/schedules/${id}`, {
        method: "DELETE",
      })
    } catch (error) {
      console.error(error)
      alert("Não foi possível remover o agendamento.")
    }
  }
}