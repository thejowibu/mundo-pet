import { api } from "./api.js"
import dayjs from "dayjs"

export async function dbInit() {
  // 1. Dados de Exemplo (iguais à imagem)
  const sampleData = [
    {
      id: "1",
      tutor: "Fernanda Costa",
      pet: "Thor",
      service: "Vacinação",
      phone: "(11) 99999-9090",
      time: "09:00",
    },
    {
      id: "2",
      tutor: "João Souza",
      pet: "Mel",
      service: "Corte de Unhas",
      phone: "(11) 99999-8080",
      time: "13:00",
    },
    {
      id: "3",
      tutor: "Pedro Martins",
      pet: "Bella",
      service: "Aplicação de Anti-pulgas",
      phone: "(11) 99999-7070",
      time: "14:00",
    },
    {
      id: "4",
      tutor: "Juliana Rocha",
      pet: "Simba",
      service: "Tosa Higiênica",
      phone: "(11) 99999-6060",
      time: "15:00",
    },
    {
      id: "5",
      tutor: "Camila Santos",
      pet: "Max",
      service: "Limpeza de Dentes",
      phone: "(11) 99999-5050",
      time: "20:00",
    },
  ]

  // 2. Data de Hoje
  const today = dayjs().format("YYYY-MM-DD")

  try {
    // 3. Busca agendamentos existentes
    const schedules = await api.fetchSchedules()
    
    // 4. Verifica se JÁ existem agendamentos para HOJE
    const hasSchedulesToday = schedules.some((schedule) => schedule.date === today)

    // 5. Se NÃO tiver nada hoje, cria os exemplos
    if (!hasSchedulesToday) {
      console.log("Banco vazio para hoje. Criando dados de exemplo...")
      
      // Usamos um loop for...of para esperar cada criação terminar antes de ir para a próxima
      // (Isso evita sobrecarregar o json-server com requisições simultâneas)
      for (const item of sampleData) {
        // Cria um ID novo e aleatório para não dar conflito com IDs antigos
        const newItem = {
          ...item,
          id: new Date().getTime() + Math.random().toString(), 
          date: today,
          created_at: dayjs().toISOString(),
        }
        
        await api.createSchedule(newItem)
      }
      
      console.log("Dados de exemplo criados com sucesso!")
      // Retorna true para avisar que criamos dados novos
      return true
    }

  } catch (error) {
    console.error("Erro ao inicializar banco de dados:", error)
  }
  
  // Retorna false se não precisou criar nada
  return false
}