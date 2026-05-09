-- Aluguel App — schema inicial + RLS
-- Execute no SQL Editor do Supabase ou via CLI.

-- Perfis (estende auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nome text not null default '',
  cpf text,
  telefone text,
  plano text not null default 'trial',
  trial_expira_em timestamptz,
  asaas_customer_id text,
  created_at timestamptz not null default now(),
  constraint profiles_plano_chk check (plano in ('trial', 'basico', 'premium'))
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger: cria perfil ao registrar usuário (nome vem de raw_user_meta_data)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, trial_expira_em)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', ''),
    now() + interval '30 days'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Imóveis
create table if not exists public.imoveis (
  id uuid primary key default gen_random_uuid(),
  proprietario_id uuid not null references public.profiles(id) on delete cascade,
  apelido text not null,
  endereco text not null default '',
  cidade text not null default '',
  estado text not null default '',
  valor_aluguel numeric(12, 2) not null check (valor_aluguel >= 0),
  dia_vencimento int not null check (dia_vencimento between 1 and 28),
  status text not null default 'vago',
  created_at timestamptz not null default now(),
  constraint imoveis_status_chk check (status in ('ocupado', 'vago', 'manutencao'))
);

create index if not exists imoveis_proprietario_id_idx on public.imoveis (proprietario_id);

alter table public.imoveis enable row level security;

create policy "imoveis_select_own"
  on public.imoveis for select
  using (proprietario_id = auth.uid());

create policy "imoveis_insert_own"
  on public.imoveis for insert
  with check (proprietario_id = auth.uid());

create policy "imoveis_update_own"
  on public.imoveis for update
  using (proprietario_id = auth.uid());

create policy "imoveis_delete_own"
  on public.imoveis for delete
  using (proprietario_id = auth.uid());

-- Inquilinos
create table if not exists public.inquilinos (
  id uuid primary key default gen_random_uuid(),
  imovel_id uuid not null references public.imoveis(id) on delete cascade,
  nome text not null,
  cpf text,
  email text,
  telefone text not null,
  data_entrada date not null default (current_date),
  data_saida date,
  ativo boolean not null default true,
  asaas_customer_id text,
  created_at timestamptz not null default now()
);

create index if not exists inquilinos_imovel_id_idx on public.inquilinos (imovel_id);

alter table public.inquilinos enable row level security;

create policy "inquilinos_select_via_imovel"
  on public.inquilinos for select
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = inquilinos.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "inquilinos_insert_via_imovel"
  on public.inquilinos for insert
  with check (
    exists (
      select 1 from public.imoveis i
      where i.id = inquilinos.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "inquilinos_update_via_imovel"
  on public.inquilinos for update
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = inquilinos.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "inquilinos_delete_via_imovel"
  on public.inquilinos for delete
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = inquilinos.imovel_id and i.proprietario_id = auth.uid()
    )
  );

-- Cobranças
create table if not exists public.cobrancas (
  id uuid primary key default gen_random_uuid(),
  imovel_id uuid not null references public.imoveis(id) on delete cascade,
  inquilino_id uuid references public.inquilinos(id) on delete set null,
  mes_referencia text not null,
  valor numeric(12, 2) not null,
  vencimento date not null,
  status text not null default 'pendente',
  asaas_id text,
  link_pagamento text,
  pago_em timestamptz,
  created_at timestamptz not null default now(),
  constraint cobrancas_status_chk check (status in ('pendente', 'pago', 'atrasado', 'cancelado')),
  constraint cobrancas_mes_ref_chk check (mes_referencia ~ '^\d{4}-\d{2}$'),
  constraint cobrancas_unique_mes unique (imovel_id, mes_referencia)
);

create index if not exists cobrancas_imovel_id_idx on public.cobrancas (imovel_id);
create index if not exists cobrancas_mes_idx on public.cobrancas (mes_referencia);

alter table public.cobrancas enable row level security;

create policy "cobrancas_select_via_imovel"
  on public.cobrancas for select
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = cobrancas.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "cobrancas_insert_via_imovel"
  on public.cobrancas for insert
  with check (
    exists (
      select 1 from public.imoveis i
      where i.id = cobrancas.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "cobrancas_update_via_imovel"
  on public.cobrancas for update
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = cobrancas.imovel_id and i.proprietario_id = auth.uid()
    )
  );

create policy "cobrancas_delete_via_imovel"
  on public.cobrancas for delete
  using (
    exists (
      select 1 from public.imoveis i
      where i.id = cobrancas.imovel_id and i.proprietario_id = auth.uid()
    )
  );

-- Notificações
create table if not exists public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  cobranca_id uuid not null references public.cobrancas(id) on delete cascade,
  tipo text not null,
  canal text not null default 'whatsapp',
  enviado_em timestamptz not null default now(),
  status text not null default 'enviado',
  constraint notificacoes_status_chk check (status in ('enviado', 'erro')),
  constraint notificacoes_tipo_chk check (
    tipo in ('lembrete_vencimento', 'cobranca_atraso', 'confirmacao_pagamento')
  )
);

create index if not exists notificacoes_cobranca_id_idx on public.notificacoes (cobranca_id);

alter table public.notificacoes enable row level security;

create policy "notificacoes_select_via_cobranca"
  on public.notificacoes for select
  using (
    exists (
      select 1
      from public.cobrancas c
      join public.imoveis i on i.id = c.imovel_id
      where c.id = notificacoes.cobranca_id and i.proprietario_id = auth.uid()
    )
  );

create policy "notificacoes_insert_via_cobranca"
  on public.notificacoes for insert
  with check (
    exists (
      select 1
      from public.cobrancas c
      join public.imoveis i on i.id = c.imovel_id
      where c.id = notificacoes.cobranca_id and i.proprietario_id = auth.uid()
    )
  );
