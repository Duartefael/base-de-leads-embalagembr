import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

// Define leads table structure inline to avoid TypeScript import issues
const leadsTableName = "leads";

const leadsData = [
  {
    nome: "Alambique Paratiana",
    segmento: "Bebidas",
    subsegmento: "Cachaçaria",
    estado: "RJ",
    email: "contato@alambiqueparatiana.com.br",
    telefone: "(24) 3371-1234",
  },
  {
    nome: "Pavio Velas Artesanais",
    segmento: "Perfumaria/Lembrancinhas",
    subsegmento: "Velas Aromáticas",
    estado: "RJ",
    email: "contato@paviovelasartesanais.com.br",
    telefone: "(24) 2713-5678",
  },
  {
    nome: "Lembranças Nobre",
    segmento: "Perfumaria/Lembrancinhas",
    subsegmento: "Lembrancinhas/Aromatizadores",
    estado: "RJ",
    email: "vendas@lembrancasnobre.com.br",
    telefone: "(21) 3852-9012",
  },
  {
    nome: "Arte em Conservas",
    segmento: "Alimentos",
    subsegmento: "Conservas/Compotas",
    estado: "RJ",
    email: "contato@arteemconservas.com.br",
    telefone: "(24) 2242-3456",
  },
  {
    nome: "Cervejaria Trilha",
    segmento: "Bebidas",
    subsegmento: "Cervejaria",
    estado: "SP",
    email: "contato@cervejariailha.com.br",
    telefone: "(11) 3456-7890",
  },
  {
    nome: "Cervejaria Tarantino",
    segmento: "Bebidas",
    subsegmento: "Cervejaria",
    estado: "SP",
    email: "vendas@cervejariatarantino.com.br",
    telefone: "(11) 4567-8901",
  },
  {
    nome: "Mazé Doces Artesanais",
    segmento: "Alimentos",
    subsegmento: "Doces/Compotas/Licores",
    estado: "SP",
    email: "contato@mazedoces.com.br",
    telefone: "(11) 5678-9012",
  },
  {
    nome: "Sítio Humaytá",
    segmento: "Alimentos",
    subsegmento: "Doces/Compotas/Geleias",
    estado: "SP",
    email: "vendas@sitiohumayta.com.br",
    telefone: "(11) 6789-0123",
  },
  {
    nome: "Compotas Ibá",
    segmento: "Alimentos",
    subsegmento: "Compotas",
    estado: "SP",
    email: "contato@compotasiba.com.br",
    telefone: "(11) 7890-1234",
  },
  {
    nome: "Troppo!",
    segmento: "Alimentos",
    subsegmento: "Antepastos",
    estado: "SP",
    email: "vendas@troppo.com.br",
    telefone: "(11) 8901-2345",
  },
  {
    nome: "Cachaça Aquarela Jequitibá",
    segmento: "Bebidas",
    subsegmento: "Cachaçaria",
    estado: "ES",
    email: "contato@cachaçaaquarela.com.br",
    telefone: "(27) 3456-7890",
  },
  {
    nome: "Catarina Velas",
    segmento: "Perfumaria/Lembrancinhas",
    subsegmento: "Velas Aromáticas",
    estado: "RJ",
    email: "vendas@catarinavelas.com.br",
    telefone: "(21) 2567-8901",
  },
  {
    nome: "AZ Fragrâncias",
    segmento: "Perfumaria/Lembrancinhas",
    subsegmento: "Essências/Aromatizadores",
    estado: "RJ",
    email: "contato@azfragrancias.com.br",
    telefone: "(21) 3678-9012",
  },
  {
    nome: "Rusticookies",
    segmento: "Alimentos",
    subsegmento: "Doces (Biscoitos)",
    estado: "SP",
    email: "vendas@rusticookies.com.br",
    telefone: "(11) 9012-3456",
  },
  {
    nome: "Empório Dona Mita",
    segmento: "Alimentos",
    subsegmento: "Doces/Geleias",
    estado: "SP",
    email: "contato@emporiodonmita.com.br",
    telefone: "(11) 9123-4567",
  },
];

async function seedDatabase() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    console.log("🌱 Iniciando seed do banco de dados...");
    
    for (const lead of leadsData) {
      const query = `INSERT INTO leads (nome, segmento, subsegmento, estado, email, telefone) VALUES (?, ?, ?, ?, ?, ?)`;
      await connection.execute(query, [
        lead.nome,
        lead.segmento,
        lead.subsegmento,
        lead.estado,
        lead.email,
        lead.telefone,
      ]);
    }

    console.log(`✅ ${leadsData.length} leads inseridos com sucesso!`);
  } catch (error) {
    console.error("❌ Erro ao fazer seed:", error);
  } finally {
    await connection.end();
  }
}

seedDatabase();
