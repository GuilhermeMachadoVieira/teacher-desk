// constants/messages.ts

export const MENSAGENS = {
    cadastro: {
      camposObrigatorios: "Nome, e-mail e senha são obrigatórios.",
      erroEmail: "Informe um endereço de e-mail válido.",
      erroSenhaCurta: "A senha deve ter pelo menos 6 caracteres.",
      erro: "Não foi possível concluir o pedido de cadastro. Confira os dados e tente novamente.",
      emailJaCadastrado: "Já existe uma conta cadastrada com este e-mail. Tente fazer login ou redefinir a senha.",
      limiteEnvioEmail: "O limite de envio de e-mails do Supabase foi atingido. Aguarde cerca de uma hora ou configure um SMTP próprio no painel do Supabase.",
      emailNaoAutorizado: "Este e-mail não está autorizado a receber mensagens pelo serviço padrão de e-mail do Supabase. Use um e-mail da equipe do projeto ou configure um SMTP próprio no painel do Supabase.",
      senhaFraca: "A senha informada é muito fraca. Escolha uma senha mais forte e tente novamente.",
      cadastroDesabilitado: "O cadastro por e-mail está desabilitado no projeto Supabase.",
      redirecionamentoInvalido: "A URL de retorno do cadastro não está autorizada no Supabase. Verifique as Redirect URLs nas configurações de autenticação.",
      sucesso: "Pedido de cadastro recebido. Se for necessário confirmar seu e-mail, siga as instruções que receber.",
    },
    login: {
      erro: "E-mail ou senha inválidos.",
    },
    redefinicaoSenha: {
      emailObrigatorio: "O e-mail é obrigatório.",
      erroRedefinir: "Não foi possível redefinir a senha.",
      sucessoRedefinir: "Verifique seu e-mail para redefinir sua senha.",
      erroAtualizar: "Não foi possível atualizar a senha.",
      sucessoAtualizar: "Senha atualizada com sucesso.",
      camposObrigatorios: "Senha e confirmação são obrigatórios.",
      senhasDiferentes: "As senhas não coincidem.",
    },
    geral: {
      erroInesperado: "Ocorreu um erro inesperado. Tente novamente.",
    }
  };
  