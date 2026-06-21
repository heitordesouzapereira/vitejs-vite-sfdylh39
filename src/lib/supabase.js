import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ─── AUTH ───────────────────────────────────────────────
export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  })

export const signOut = () => supabase.auth.signOut()

// ─── GRUPOS ─────────────────────────────────────────────
export const criarGrupo = async (nome, adminId) => {
  const { data, error } = await supabase
    .from('grupos')
    .insert({ nome, admin_id: adminId })
    .select()
    .single()
  if (error) throw error
  return data
}

export const buscarGruposDoUsuario = async (userId) => {
  const { data, error } = await supabase
    .from('membros')
    .select('grupo:grupos(*)')
    .eq('user_id', userId)
  if (error) throw error
  return data.map(m => m.grupo)
}

export const buscarGrupo = async (grupoId) => {
  const { data, error } = await supabase
    .from('grupos')
    .select('*')
    .eq('id', grupoId)
    .single()
  if (error) throw error
  return data
}

// ─── MEMBROS ────────────────────────────────────────────
export const entrarNoGrupo = async (grupoId, userId, nome, avatar) => {
  const { data, error } = await supabase
    .from('membros')
    .upsert({ grupo_id: grupoId, user_id: userId, nome, avatar_url: avatar },
      { onConflict: 'grupo_id,user_id' })
    .select()
    .single()
  if (error) throw error
  return data
}

export const buscarMembros = async (grupoId) => {
  const { data, error } = await supabase
    .from('membros')
    .select('*')
    .eq('grupo_id', grupoId)
    .order('nome')
  if (error) throw error
  return data
}

// ─── LIVROS ─────────────────────────────────────────────
export const criarLivro = async (livro) => {
  const { data, error } = await supabase
    .from('livros')
    .insert(livro)
    .select()
    .single()
  if (error) throw error
  return data
}

export const buscarLivroAtivo = async (grupoId) => {
  const { data, error } = await supabase
    .from('livros')
    .select('*')
    .eq('grupo_id', grupoId)
    .eq('status', 'ativo')
    .maybeSingle()
  if (error) throw error
  return data
}

export const buscarHistoricoLivros = async (grupoId) => {
  const { data, error } = await supabase
    .from('livros')
    .select('*')
    .eq('grupo_id', grupoId)
    .eq('status', 'encerrado')
    .order('data_encerramento', { ascending: false })
  if (error) throw error
  return data
}

export const encerrarLivro = async (livroId) => {
  const { error } = await supabase
    .from('livros')
    .update({ status: 'encerrado', data_encerramento: new Date().toISOString() })
    .eq('id', livroId)
  if (error) throw error
}

// ─── PROGRESSO ──────────────────────────────────────────
export const atualizarProgresso = async (livroId, membroId, pagina) => {
  const { data, error } = await supabase
    .from('progresso')
    .upsert(
      { livro_id: livroId, membro_id: membroId, pagina_atual: pagina, atualizado_em: new Date().toISOString() },
      { onConflict: 'livro_id,membro_id' }
    )
    .select()
    .single()
  if (error) throw error
  return data
}

export const buscarProgressos = async (livroId) => {
  const { data, error } = await supabase
    .from('progresso')
    .select('*, membro:membros(nome, avatar_url)')
    .eq('livro_id', livroId)
  if (error) throw error
  return data
}

// ─── TRECHOS ────────────────────────────────────────────
export const adicionarTrecho = async (trecho) => {
  const { data, error } = await supabase
    .from('trechos')
    .insert(trecho)
    .select('*, membro:membros(nome, avatar_url)')
    .single()
  if (error) throw error
  return data
}

export const buscarTrechos = async (livroId) => {
  const { data, error } = await supabase
    .from('trechos')
    .select('*, membro:membros(nome, avatar_url)')
    .eq('livro_id', livroId)
    .order('pagina', { ascending: true })
  if (error) throw error
  return data
}

export const buscarTrechosDoMembro = async (livroId, membroId) => {
  const { data, error } = await supabase
    .from('trechos')
    .select('*')
    .eq('livro_id', livroId)
    .eq('membro_id', membroId)
    .order('pagina')
  if (error) throw error
  return data
}

export const deletarTrecho = async (trechoId) => {
  const { error } = await supabase
    .from('trechos')
    .delete()
    .eq('id', trechoId)
  if (error) throw error
}

// ─── NOTAS PESSOAIS ─────────────────────────────────────
export const salvarNota = async (nota) => {
  const { data, error } = await supabase
    .from('notas_pessoais')
    .upsert(nota, { onConflict: 'livro_id,membro_id' })
    .select()
    .single()
  if (error) throw error
  return data
}

export const buscarNota = async (livroId, membroId) => {
  const { data, error } = await supabase
    .from('notas_pessoais')
    .select('*')
    .eq('livro_id', livroId)
    .eq('membro_id', membroId)
    .maybeSingle()
  if (error) throw error
  return data
}

export const buscarTodasNotas = async (livroId) => {
  const { data, error } = await supabase
    .from('notas_pessoais')
    .select('*, membro:membros(nome, avatar_url)')
    .eq('livro_id', livroId)
    .eq('publica', true)
  if (error) throw error
  return data
}