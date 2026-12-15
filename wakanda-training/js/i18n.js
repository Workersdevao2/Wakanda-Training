/**
 * Wakanda Training, PT / EN i18n
 * Toggle is in the header (outside hamburger). Preference saved in localStorage.
 */
(function () {
  const STORAGE_KEY = 'wakanda_lang';
  const DEFAULT_LANG = 'pt';

  const translations = {
    /* ---------- Nav ---------- */
    'nav.home': { pt: 'Início', en: 'Home' },
    'nav.about': { pt: 'Sobre Nós', en: 'About' },
    'nav.modalities': { pt: 'Modalidades', en: 'Programs' },
    'nav.projects': { pt: 'Projetos', en: 'Projects' },
    'nav.corporate': { pt: 'Empresas', en: 'Corporate' },
    'nav.schedule': { pt: 'Horários', en: 'Schedule' },
    'nav.pricing': { pt: 'Preçário', en: 'Pricing' },
    'nav.shop': { pt: 'Loja', en: 'Shop' },
    'nav.results': { pt: 'Resultados', en: 'Results' },
    'nav.enroll': { pt: 'Inscrição', en: 'Join' },
    'nav.member': { pt: 'Área do membro', en: 'Member area' },
    'nav.contact': { pt: 'Contacto', en: 'Contact' },
    'announce.text': {
      pt: 'SOS WAKANDA · <em>Incêndio</em> · Ajuda a reerguer o ginásio',
      en: 'SOS WAKANDA · <em>Fire</em> · Help rebuild the gym'
    },
    'nav.sos': { pt: 'SOS', en: 'SOS' },

    /* ---------- Common / footer ---------- */
    'footer.nav': { pt: 'Navegação', en: 'Navigate' },
    'footer.contact': { pt: 'Contacto', en: 'Contact' },
    'footer.rights': { pt: '© 2026 Wakanda Training. Todos os direitos reservados.', en: '© 2026 Wakanda Training. All rights reserved.' },
    'footer.tagline': { pt: 'Mais que treino, uma comunidade.', en: 'More than training. A community.' },
    'footer.address': {
      pt: 'Benfica, Rua Direita do BFA<br>Defronte ao Condomínio Ville Vermont<br>Luanda, Angola',
      en: 'Benfica, Rua Direita do BFA<br>Opposite Ville Vermont Condo<br>Luanda, Angola'
    },
    'aria.menu': { pt: 'Menu', en: 'Menu' },
    'aria.cart': { pt: 'Carrinho', en: 'Cart' },
    'aria.lang': { pt: 'Mudar idioma', en: 'Change language' },
    'aria.close': { pt: 'Fechar menu', en: 'Close menu' },

    /* ---------- Home ---------- */
    'home.tag': { pt: 'High Performance • Luanda', en: 'High Performance • Luanda' },
    'home.h1': { pt: 'Mais que treino.<br>Uma comunidade.', en: 'More than training.<br>A community.' },
    'home.lead': {
      pt: 'Ginásio high performance em Benfica, Luanda. CrossFit, Hyrox, Musculação, Kickboxing, Zumba e o Gordus Project. Disciplina, comunidade e resultados reais.',
      en: 'High-performance gym in Benfica, Luanda. CrossFit, Hyrox, Strength, Kickboxing, Zumba and the Gordus Project. Discipline, community and real results.'
    },
    'home.cta.trial': { pt: 'Aula Experimental Grátis', en: 'Free Trial Class' },
    'home.cta.gordus': { pt: 'Ver Gordus Project', en: 'See Gordus Project' },
    'home.sos.tag': { pt: 'Urgente', en: 'Urgent' },
    'home.sos.h2': { pt: 'SOS Wakanda Training', en: 'SOS Wakanda Training' },
    'home.sos.lead': {
      pt: 'Um incêndio devastou o nosso espaço e consumiu os equipamentos. Hoje precisamos da força da nossa comunidade para recomeçar.',
      en: 'A fire destroyed our space and equipment. Today we need the strength of our community to start again.'
    },
    'home.sos.cta': { pt: 'Contribuir agora', en: 'Contribute now' },
    'home.sos.more': { pt: 'Ver a história completa', en: 'See the full story' },
    'home.gordus.tag': { pt: 'Campanha activa', en: 'Active campaign' },
    'home.gordus.h2': { pt: 'Gordus Project', en: 'Gordus Project' },
    'home.gordus.lead': {
      pt: 'A tua transformação começa agora. 6 meses, 4 grupos, uma missão.',
      en: 'Your transformation starts now. 6 months, 4 groups, one mission.'
    },
    'home.gordus.body': {
      pt: 'Liderado pelo Coach Wilson Benjamim. Treino presencial, online e outdoor · Nutrição · Mentalidade.',
      en: 'Led by Coach Wilson Benjamim. In-person, online and outdoor training · Nutrition · Mindset.'
    },
    'home.gordus.offer': { pt: 'Operação Dezembro 90 Plus', en: 'Operation December 90 Plus' },
    'home.gordus.dates': { pt: '21 Set → 21 Dez 2026 · 120.000 KZ', en: '21 Sep → 21 Dec 2026 · 120,000 KZ' },
    'home.gordus.offerBody': {
      pt: 'Treino + Nutrição + Mentalidade. Programa online, corrida às quartas, aula aos sábados. <strong style="color: var(--text);">Bónus:</strong> Quadras Festivas (Dez–Jan) gratuito.',
      en: 'Training + Nutrition + Mindset. Online program, Wednesday runs, Saturday group class. <strong style="color: var(--text);">Bonus:</strong> Holiday season program (Dec–Jan) free.'
    },
    'home.gordus.join': { pt: 'Inscreve-te agora', en: 'Join now' },
    'home.gordus.more': { pt: 'Conhecer o Projeto', en: 'Learn more' },
    'home.mod.h2': { pt: 'Modalidades', en: 'Programs' },
    'home.mod.lead': { pt: 'Escolhe o teu caminho. Nós acompanhamos a evolução.', en: 'Choose your path. We guide the progress.' },
    'home.mod.all': { pt: 'Ver todas as modalidades', en: 'View all programs' },
    'home.community.h2': { pt: 'Mais que treino. É comunidade.', en: 'More than training. It’s community.' },
    'home.community.lead': {
      pt: 'Pessoas reais, objetivos reais e uma energia que te faz evoluir. Ambiente acolhedor para todos os níveis.',
      en: 'Real people, real goals and energy that pushes you forward. A welcoming space for every level.'
    },
    'home.community.cta': { pt: 'Junta-te a nós', en: 'Join us' },

    /* ---------- About ---------- */
    'about.h1': { pt: 'Sobre a Wakanda Training', en: 'About Wakanda Training' },
    'about.lead': {
      pt: 'Mais que um ginásio. Uma comunidade de superação.',
      en: 'More than a gym. A community built on progress.'
    },
    'about.team': { pt: 'A nossa equipa', en: 'Our team' },
    'about.team.lead': {
      pt: 'Coaches dedicados a acompanhar a tua evolução todos os dias.',
      en: 'Coaches dedicated to your progress every day.'
    },

    /* ---------- Modalities ---------- */
    'mod.h1': { pt: 'Modalidades', en: 'Programs' },
    'mod.lead': { pt: 'CrossFit, Hyrox, Kickboxing, Zumba e mais em Benfica, Luanda. Escolhe o teu caminho — nós acompanhamos a evolução.', en: 'CrossFit, Hyrox, Kickboxing, Zumba and more in Benfica, Luanda. Choose your path — we guide the progress.' },
    'mod.more': { pt: 'Saber mais', en: 'Learn more' },
    'mod.book': { pt: 'Reservar vaga', en: 'Book a spot' },
    'mod.q.h2': { pt: 'Tens uma pergunta?', en: 'Have a question?' },
    'mod.q.lead': {
      pt: 'Preços, horários, nível, aula experimental: envia no WhatsApp com os detalhes certos.',
      en: 'Pricing, schedule, level, trial class: send on WhatsApp with the right details.'
    },
    'mod.start.h2': { pt: 'Não sabes por onde começar?', en: 'Not sure where to start?' },
    'mod.start.cta': { pt: 'Aula experimental grátis', en: 'Free trial class' },

    /* ---------- Projects ---------- */
    'proj.h1': { pt: 'Projetos de Transformação', en: 'Transformation Projects' },
    'proj.lead': {
      pt: 'Programas pensados para mudar vidas de forma real e sustentável.',
      en: 'Programs designed to change lives in a real and lasting way.'
    },
    'proj.featured': { pt: 'Em destaque', en: 'Featured' },
    'proj.join': { pt: 'Inscreve-te agora', en: 'Join now' },
    'proj.join.90': { pt: 'Inscreve-te agora, “GORDUS 90”', en: 'Join now, “GORDUS 90”' },
    'proj.90.p': {
      pt: '90 dias para transformares o teu corpo, a tua saúde e a tua mentalidade antes das festas. Ideal para quem nunca treinou, para quem já tentou e parou, ou para quem quer terminar 2026 em grande.',
      en: '90 days to transform your body, health and mindset before the holidays. Ideal if you have never trained, tried and stopped, or want to finish 2026 strong.'
    },
    'proj.full.h2': { pt: 'Gordus Project, 6 Meses', en: 'Gordus Project, 6 Months' },
    'proj.phases.h3': { pt: 'As 3 Fases', en: 'The 3 Phases' },
    'proj.phase1': {
      pt: '<strong style="color: var(--text);">Fase 1, Kickstart (Meses 1-2)</strong><br>Mudança de hábitos',
      en: '<strong style="color: var(--text);">Phase 1, Kickstart (Months 1-2)</strong><br>Habit change'
    },
    'proj.phase2.full': {
      pt: '<strong style="color: var(--text);">Fase 2: Transformação (Meses 3-4)</strong><br>Treinos intensos + desafios',
      en: '<strong style="color: var(--text);">Phase 2: Transformation (Months 3-4)</strong><br>Intense training + challenges'
    },
    'proj.phase3': {
      pt: '<strong style="color: var(--text);">Fase 3, Performance & Lifestyle (Meses 5-6)</strong><br>Consolidação e competição final',
      en: '<strong style="color: var(--text);">Phase 3, Performance & Lifestyle (Months 5-6)</strong><br>Consolidation and final competition'
    },
    'proj.groups.h3': { pt: 'Divisão em 4 Grupos', en: 'Divided into 4 Groups' },
    'proj.group.a': { pt: 'Grupo A: Sobrepeso', en: 'Group A: Overweight' },
    'proj.group.b': { pt: 'Grupo B: Obesidade Grau I', en: 'Group B: Obesity Grade I' },
    'proj.group.c': { pt: 'Grupo C: Obesidade Grau II', en: 'Group C: Obesity Grade II' },
    'proj.group.d': { pt: 'Grupo D: Obesidade Grau III', en: 'Group D: Obesity Grade III' },
    'proj.groups.note': {
      pt: 'Cada grupo tem o seu coach representante e acompanhamento contínuo.',
      en: 'Each group has its representative coach and ongoing support.'
    },
    'proj.prize.h3': { pt: 'O Grande Prémio', en: 'The Grand Prize' },
    'proj.cta.p': {
      pt: 'É a oportunidade de ganhar saúde, recuperar autoestima, viver com mais energia e fazer parte de uma comunidade que te apoia. Sabemos que a luta contra a obesidade é física, emocional e psicológica. O Gordus Project é mais do que treino: é comunidade, apoio e saúde integral.',
      en: 'It is the chance to gain health, rebuild self-esteem, live with more energy and join a community that supports you. We know the fight against obesity is physical, emotional and psychological. Gordus Project is more than training: community, support and whole-person health.'
    },

    /* ---------- Schedule ---------- */
    'sch.h1': { pt: 'Horários', en: 'Schedule' },
    'sch.lead': {
      pt: 'Horários de aulas em Luanda (Benfica). Escolhe o melhor slot e confirma no WhatsApp.',
      en: 'Class schedule in Luanda (Benfica). Pick the best slot and confirm on WhatsApp.'
    },
    'sch.note': {
      pt: 'Horários sujeitos a alteração. Confirma sempre no WhatsApp.',
      en: 'Times may change. Always confirm on WhatsApp.'
    },
    'sch.temp.title': { pt: 'Treinos temporários', en: 'Temporary training locations' },
    'sch.temp.body': {
      pt: 'Após o incêndio no ginásio, os horários e o local podem mudar. Contacta-nos no WhatsApp para confirmares o local actual e a disponibilidade.',
      en: 'After the gym fire, times and location may change. Contact us on WhatsApp to confirm the current venue and availability.'
    },
    'sch.temp.cta': { pt: 'Confirmar no WhatsApp', en: 'Confirm on WhatsApp' },
    'sch.highlights': { pt: 'Destaques', en: 'Highlights' },
    'sch.try.h2': { pt: 'Queres experimentar?', en: 'Want to try?' },
    'sch.try.lead': {
      pt: 'Aula experimental gratuita. Escolhe o horário que te der mais jeito.',
      en: 'Free trial class. Choose a time that works for you.'
    },
    'sch.try.cta': { pt: 'Agendar agora', en: 'Book now' },

    /* ---------- Pricing ---------- */
    'price.h1': { pt: 'Preçário', en: 'Pricing' },
    'price.lead': {
      pt: 'Aulas de grupo e treino personalizado. Transparência total.',
      en: 'Group classes and personal training. Full transparency.'
    },
    'price.group': { pt: 'Aulas de grupo', en: 'Group classes' },
    'price.pt': { pt: 'Treino personalizado', en: 'Personal training' },
    'price.pay': { pt: 'Pagamento', en: 'Payment' },
    'price.cta': { pt: 'Pronto para começar?', en: 'Ready to start?' },
    'price.ask': { pt: 'Pedir preçário no WhatsApp', en: 'Ask for pricing on WhatsApp' },

    /* ---------- Shop ---------- */
    'shop.h1': { pt: 'Loja Oficial', en: 'Official Shop' },
    'shop.lead': { pt: 'Veste a tribo. Treina com o equipamento certo.', en: 'Wear the tribe. Train with the right gear.' },
    'shop.add': { pt: 'Adicionar', en: 'Add to cart' },
    'shop.cart': { pt: 'Carrinho', en: 'Cart' },
    'shop.checkout': { pt: 'Enviar pedido no WhatsApp', en: 'Send order on WhatsApp' },
    'shop.empty': { pt: 'O carrinho está vazio.', en: 'Your cart is empty.' },
    'shop.total': { pt: 'Total', en: 'Total' },

    /* ---------- Results ---------- */
    'res.h1': { pt: 'Resultados & Transformações', en: 'Results & Transformations' },
    'res.lead': {
      pt: 'Histórias reais. Pessoas reais. Evolução real.',
      en: 'Real stories. Real people. Real progress.'
    },

    /* ---------- Enroll ---------- */
    'enroll.h1': { pt: 'Inscrição', en: 'Join' },
    'enroll.lead': {
      pt: 'Queremos treinar contigo. Preenche e envia no WhatsApp.',
      en: 'We want to train with you. Fill in and send on WhatsApp.'
    },
    'enroll.form.h2': { pt: 'Pedido de inscrição', en: 'Enrollment request' },
    'enroll.form.lead': {
      pt: 'Preenche os dados. No WhatsApp envias a mensagem e, em seguida, anexas o bilhete e a foto.',
      en: 'Fill in your details. On WhatsApp you send the message, then attach your ID and photo.'
    },
    'enroll.name': { pt: 'Nome completo *', en: 'Full name *' },
    'enroll.phone': { pt: 'Telefone / WhatsApp *', en: 'Phone / WhatsApp *' },
    'enroll.email': { pt: 'Email (opcional)', en: 'Email (optional)' },
    'enroll.age': { pt: 'Idade', en: 'Age' },
    'enroll.height': { pt: 'Altura e peso', en: 'Height and weight' },
    'enroll.type': { pt: 'Quero inscrever-me em *', en: 'I want to join *' },
    'enroll.detail': { pt: 'Modalidade / evento *', en: 'Program / event *' },
    'enroll.payment': { pt: 'Método de pagamento preferido (opcional)', en: 'Preferred payment method (optional)' },
    'enroll.address': { pt: 'Morada / zona (opcional)', en: 'Address / area (optional)' },
    'enroll.time': { pt: 'Horário preferido (opcional)', en: 'Preferred time (optional)' },
    'enroll.msg': { pt: 'Objectivos / mensagem (opcional)', en: 'Goals / message (optional)' },
    'enroll.docs.title': {
      pt: 'Para concluir no WhatsApp, anexa também:',
      en: 'To complete on WhatsApp, also attach:'
    },
    'enroll.docs.id': { pt: 'Bilhete de identidade', en: 'ID document' },
    'enroll.docs.id.hint': { pt: '(PDF ou foto legível)', en: '(PDF or clear photo)' },
    'enroll.docs.photo': { pt: 'Foto meio corpo', en: 'Half-body photo' },
    'enroll.docs.photo.hint': { pt: '(tipo passe ou selfie)', en: '(passport-style or selfie)' },
    'enroll.docs.relative': { pt: 'WhatsApp de um parente', en: 'A relative’s WhatsApp' },
    'enroll.docs.social': { pt: 'Instagram e TikTok', en: 'Instagram and TikTok' },
    'enroll.docs.social.hint': { pt: '(se tiveres)', en: '(if you have them)' },
    'enroll.docs.bonus': { pt: 'Bónus: 3 amigos dos arredores', en: 'Bonus: 3 friends nearby' },
    'enroll.submit': { pt: 'Enviar inscrição no WhatsApp', en: 'Send enrollment on WhatsApp' },
    'enroll.note': {
      pt: 'Abre o WhatsApp com a mensagem pronta. Envia o texto e, na mesma conversa, anexa o bilhete e a foto.',
      en: 'Opens WhatsApp with the message ready. Send the text, then attach your ID and photo in the same chat.'
    },

    'enroll.opt.mod': { pt: 'Modalidade (aulas / packs)', en: 'Program (classes / packs)' },
    'enroll.opt.re': { pt: 'Reinscrição (10.000 AKZ)', en: 'Re-enrollment (10.000 AKZ)' },
    'enroll.opt.gordus': { pt: 'Gordus Project 90 Plus', en: 'Gordus Project 90 Plus' },
    'enroll.opt.event': { pt: 'Evento', en: 'Event' },
    'enroll.opt.trial': { pt: 'Aula experimental', en: 'Trial class' },
    'enroll.opt.online': { pt: 'Treino Online (Dez–Jan)', en: 'Online Training (Dec–Jan)' },

    /* ---------- Conta / Membro portal ---------- */
    'conta.site': { pt: 'Site', en: 'Site' },
    'conta.login.title': { pt: 'Área do membro', en: 'Member area' },
    'conta.login.lead': { pt: 'Entre com o email registado no clube.', en: 'Sign in with the email on your club record.' },
    'conta.register.title': { pt: 'Criar conta', en: 'Create account' },
    'conta.register.lead': { pt: 'Use o mesmo email que está no seu registo de sócio.', en: 'Use the same email that is on your member record.' },
    'conta.tab.login': { pt: 'Entrar', en: 'Sign in' },
    'conta.tab.register': { pt: 'Criar conta', en: 'Create account' },
    'conta.email': { pt: 'Email', en: 'Email' },
    'conta.email.member': { pt: 'Email do sócio', en: 'Member email' },
    'conta.password': { pt: 'Palavra-passe', en: 'Password' },
    'conta.password.confirm': { pt: 'Confirmar palavra-passe', en: 'Confirm password' },
    'conta.show': { pt: 'Mostrar', en: 'Show' },
    'conta.remember': { pt: 'Manter sessão iniciada', en: 'Stay signed in' },
    'conta.login.submit': { pt: 'Entrar', en: 'Sign in' },
    'conta.register.submit': { pt: 'Criar conta', en: 'Create account' },
    'conta.note': {
      pt: 'A conta só pode ser criada com o email já associado ao seu registo de sócio. Não se lembra do email? Contacte o ginásio pelo WhatsApp ou pela página de Contacto.',
      en: 'An account can only be created with the email already linked to your member record. Forgotten the email? Contact the gym on WhatsApp or via the Contact page.'
    },
    'membro.area': { pt: 'Área do membro', en: 'Member area' },
    'membro.nav.treino': { pt: 'Treino', en: 'Training' },
    'membro.nav.plano': { pt: 'Plano', en: 'Plan' },
    'membro.nav.conta': { pt: 'Minha conta', en: 'My account' },
    'membro.site': { pt: 'Ver website', en: 'View website' },
    'membro.logout': { pt: 'Sair', en: 'Sign out' },
    'membro.treino.title': { pt: 'Treino', en: 'Training' },
    'membro.treino.lead': {
      pt: 'Programa diário online — Dezembro e Janeiro. Treina em casa, no ginásio ou na rua.',
      en: 'Daily online programme — December and January. Train at home, in the gym or outdoors.'
    },
    'membro.treino.empty': {
      pt: 'Ainda não há treinos publicados. Volta em breve — a equipa está a carregar o programa diário.',
      en: 'No workouts published yet. Check back soon — the team is uploading the daily programme.'
    },
    'membro.plano.title': { pt: 'Plano', en: 'Plan' },
    'membro.plano.pack': { pt: 'Pack / plano', en: 'Pack / plan' },
    'membro.plano.cycle': { pt: 'Período', en: 'Period' },
    'membro.plano.start': { pt: 'Início', en: 'Start' },
    'membro.plano.end': { pt: 'Fim', en: 'End' },
    'membro.plano.note': {
      pt: 'Gratuito para atletas com mensalidade paga. O espaço físico está temporariamente offline — a Wakanda continua a treinar online.',
      en: 'Free for athletes with paid membership. The physical space is temporarily offline — Wakanda keeps training online.'
    },
    'membro.conta.title': { pt: 'Minha conta', en: 'My account' },
    'membro.conta.name': { pt: 'Nome', en: 'Name' },
    'membro.conta.email': { pt: 'Email', en: 'Email' },
    'membro.conta.member': { pt: 'Nº sócio', en: 'Member no.' },
    'membro.conta.lastlogin': { pt: 'Último acesso', en: 'Last login' },
    'membro.conta.pwdnote': {
      pt: 'Para alterar a palavra-passe, contacte o ginásio. Em breve estará disponível aqui.',
      en: 'To change your password, contact the gym. It will be available here soon.'
    },
    'membro.conta.pwd.title': { pt: 'Alterar palavra-passe', en: 'Change password' },
    'membro.conta.pwd.current': { pt: 'Palavra-passe actual', en: 'Current password' },
    'membro.conta.pwd.new': { pt: 'Nova palavra-passe', en: 'New password' },
    'membro.conta.pwd.confirm': { pt: 'Confirmar nova palavra-passe', en: 'Confirm new password' },
    'membro.conta.pwd.submit': { pt: 'Guardar palavra-passe', en: 'Save password' },
    'enroll.mod.label': { pt: 'Modalidade de interesse', en: 'Program of interest' },
    'enroll.mod.label.req': { pt: 'Modalidade *', en: 'Program *' },
    'enroll.mod.all': { pt: 'Todas — acesso do pack de grupo', en: 'All — group pack access' },
    'enroll.mod.hint': {
      pt: 'No pack de grupo podes treinar várias modalidades. Indica a principal se quiseres.',
      en: 'A group pack includes several classes. Pick a main one if you want.'
    },
    'enroll.mod.cf': { pt: 'CrossFit & Hyrox', en: 'CrossFit & Hyrox' },
    'enroll.mod.musc': { pt: 'Musculação', en: 'Strength' },
    'enroll.mod.kb': { pt: 'Kickboxing', en: 'Kickboxing' },
    'enroll.mod.judo': { pt: 'Judô', en: 'Judo' },
    'enroll.mod.bjj': { pt: 'Jiu Jitsu Brasileiro', en: 'Brazilian Jiu Jitsu' },
    'enroll.mod.zumba': { pt: 'Zumba', en: 'Zumba' },
    'enroll.mod.kids': { pt: 'Functional Kids', en: 'Functional Kids' },
    'enroll.mod.rg': { pt: 'Ginástica Rítmica', en: 'Rhythmic Gymnastics' },
    'enroll.mod.wl': { pt: 'Weightlifting', en: 'Weightlifting' },
    'enroll.mod.gap': { pt: 'G.A.P.', en: 'G.A.P.' },
    'enroll.mod.other': { pt: 'Outro', en: 'Other' },
    'enroll.evt.label': { pt: 'Evento *', en: 'Event *' },
    'enroll.trial.label': { pt: 'Quero experimentar *', en: 'I want to try *' },
    'enroll.trial.unsure': { pt: 'Ainda não sei', en: 'Not sure yet' },
    'enroll.plan.label': { pt: 'Tipo de plano *', en: 'Plan type *' },
    'enroll.plan.group': { pt: 'Aulas de grupo', en: 'Group classes' },
    'enroll.plan.pt': { pt: 'Treino personalizado (PT)', en: 'Personal training (PT)' },
    'enroll.plan.wilson': {
      pt: 'Aulas personalizadas · Coach Wilson',
      en: 'Personal sessions · Coach Wilson'
    },
    'enroll.plan.drop': { pt: 'Aula ou sessão avulsa', en: 'Drop-in class or session' },
    'enroll.plan.unsure': { pt: 'Ainda não sei — quero aconselhar-me', en: 'Not sure — I want advice' },
    'enroll.pack.group': { pt: 'Pack de grupo (frequência) *', en: 'Group pack (frequency) *' },
    'enroll.pack.pt': { pt: 'Pack de treino personalizado *', en: 'Personal training pack *' },
    'enroll.pack.wilson': {
      pt: 'Pack / sessão Coach Wilson *',
      en: 'Coach Wilson pack / session *'
    },
    'enroll.pack.drop': { pt: 'Aula ou sessão avulsa *', en: 'Drop-in class or session *' },
    'enroll.pack.pick': { pt: 'Selecciona o pack...', en: 'Select a pack...' },
    'enroll.pack.group.hint': {
      pt: 'Validade 30 dias · inscrição à parte (20.000 AKZ)',
      en: 'Valid 30 days · enrollment fee separate (20.000 AKZ)'
    },
    'enroll.pack.pt.hint': {
      pt: 'Sessões de 1 hora · validade 30 dias · inscrição à parte (20.000 AKZ)',
      en: '1-hour sessions · valid 30 days · enrollment fee separate (20.000 AKZ)'
    },
    'enroll.pack.wilson.hint': {
      pt: 'Sessões de 1 hora · validade 30 dias · inscrição 40.000 AKZ à parte',
      en: '1-hour sessions · valid 30 days · enrollment 40.000 AKZ separate'
    },
    'enroll.wilson.assess': {
      pt: 'Incluir avaliação física (50.000 AKZ)',
      en: 'Include physical assessment (50.000 AKZ)'
    },
    'enroll.wilson.assess.hint': {
      pt: 'Opcional no início do acompanhamento com o Coach Wilson.',
      en: 'Optional at the start of coaching with Coach Wilson.'
    },
    'enroll.wilson.local': { pt: 'Local das sessões *', en: 'Session location *' },
    'enroll.wilson.local.hint': {
      pt: 'A taxa de deslocação aplica-se quando o Coach se desloca até si.',
      en: 'Travel fee applies when the Coach comes to you.'
    },
    'enroll.fee.check': {
      pt: 'Sou novo no ginásio — a taxa de inscrição é 20.000 AKZ (além do pack).',
      en: 'I am new to the gym — the enrollment fee is 20.000 AKZ (on top of the pack).'
    },
    'enroll.fee.hint': {
      pt: 'Se já fores membro activo, deixa desmarcado. Reinscrição usa o tipo “Reinscrição” (10.000 AKZ).',
      en: 'If you are already an active member, leave unchecked. Returning members use “Re-enrollment” (10.000 AKZ).'
    },
    'enroll.docs.member.title': {
      pt: 'Para concluir no WhatsApp, anexa também:',
      en: 'To finish on WhatsApp, also send:'
    },
    'enroll.docs.re.title': {
      pt: 'Para a reinscrição no WhatsApp:',
      en: 'For re-enrollment on WhatsApp:'
    },
    'enroll.docs.re.1': { pt: 'Confirma que queres voltar (taxa 10.000 AKZ)', en: 'Confirm you want to return (fee 10.000 AKZ)' },
    'enroll.docs.re.2': { pt: 'Indica o pack que queres retomar (opcional)', en: 'Say which pack you want to resume (optional)' },
    'enroll.docs.re.3': { pt: 'Comprovativo de pagamento da reinscrição', en: 'Proof of payment for re-enrollment' },
    'enroll.docs.gordus.title': {
      pt: 'Para concluir o Gordus no WhatsApp, anexa também:',
      en: 'To finish Gordus on WhatsApp, also send:'
    },
    'enroll.docs.gordus.photo': { pt: 'Foto meio corpo (antes do desafio)', en: 'Half-body photo (before the challenge)' },
    'enroll.docs.event.title': {
      pt: 'No WhatsApp confirma também:',
      en: 'On WhatsApp also confirm:'
    },
    'enroll.docs.event.1': { pt: 'Que evento queres e quantas pessoas', en: 'Which event and how many people' },
    'enroll.docs.event.2': { pt: 'Comprovativo de pagamento (quando aplicável)', en: 'Proof of payment (when applicable)' },
    'enroll.docs.trial.title': {
      pt: 'Para a aula experimental:',
      en: 'For the trial class:'
    },
    'enroll.docs.trial.1': { pt: 'Não precisas de documentos agora', en: 'No documents needed now' },
    'enroll.docs.trial.2': { pt: 'Confirma no WhatsApp o dia e a hora', en: 'Confirm day and time on WhatsApp' },
    'enroll.docs.trial.3': { pt: 'Leva roupa de treino e água', en: 'Bring training clothes and water' },
    'enroll.docs.default.title': { pt: 'Depois de enviar:', en: 'After you send:' },
    'enroll.docs.default.1': {
      pt: 'Escolhe acima em que te queres inscrever',
      en: 'Choose above what you want to join'
    },
    'enroll.docs.default.2': {
      pt: 'A lista do que anexar no WhatsApp actualiza-se automaticamente',
      en: 'The WhatsApp attachment list updates automatically'
    },
    'enroll.popular': { pt: 'Mais popular', en: 'Most popular' },
    'enroll.best': { pt: 'Melhor valor', en: 'Best value' },
    'enroll.full': { pt: 'Acesso total', en: 'Full access' },
    'enroll.member': { pt: 'membro', en: 'member' },
    'enroll.visitor': { pt: 'visitante', en: 'visitor' },

    'enroll.info.h2': { pt: 'Só queres informação?', en: 'Just looking for info?' },
    'enroll.info.lead': {
      pt: 'Para preços, horários ou dúvidas sobre uma modalidade, usa o formulário na página Modalidades ou o Preçário.',
      en: 'For prices, schedules or questions about a program or event, use the forms on Programs and Events.'
    },
    'enroll.info.mod': { pt: 'Perguntar sobre modalidades', en: 'Ask about programs' },
    'enroll.info.ev': { pt: 'Perguntar sobre eventos', en: 'Ask about events' },
    'enroll.info.price': { pt: 'Ver preçário', en: 'View pricing' },

    /* ---------- Contact ---------- */
    'contact.h1': { pt: 'Contacto', en: 'Contact' },
    'contact.lead': {
      pt: 'Wakanda Training em Benfica, Rua Direita do BFA (defronte Ville Vermont), Luanda. Fala connosco no WhatsApp.',
      en: 'Wakanda Training in Benfica, Rua Direita do BFA (opposite Ville Vermont), Luanda. Reach us on WhatsApp.'
    },
    'contact.talk': { pt: 'Fala connosco', en: 'Talk to us' },
    'contact.talk.lead': {
      pt: 'Preferimos WhatsApp para respostas rápidas. Podes agendar aula experimental, pedir informações sobre o Gordus Project ou qualquer modalidade.',
      en: 'We prefer WhatsApp for fast replies. Book a trial class or ask about Gordus Project or any program.'
    },
    'contact.wa': { pt: 'Agendar via WhatsApp', en: 'Book via WhatsApp' },
    'contact.location': { pt: 'Localização', en: 'Location' },
    'contact.maps': { pt: 'Abrir no Google Maps', en: 'Open in Google Maps' },
    'contact.space': { pt: 'O nosso espaço', en: 'Our space' },
    'contact.banks': { pt: 'Contas bancárias', en: 'Bank accounts' },
    'contact.banks.lead': {
      pt: 'Corpos Malhados Prestação de Serviço, Lda · Envia sempre o comprovativo no WhatsApp',
      en: 'Corpos Malhados Prestação de Serviço, Lda · Always send the receipt on WhatsApp'
    },
    'contact.quick': { pt: 'Mensagens rápidas', en: 'Quick messages' },
    'contact.quick.lead': {
      pt: 'Clica e a conversa no WhatsApp já começa com o texto certo.',
      en: 'Tap and WhatsApp opens with the right message ready.'
    },

    /* ---------- Form shared ---------- */
    'form.name': { pt: 'Nome *', en: 'Name *' },
    'form.phone': { pt: 'Telefone / WhatsApp *', en: 'Phone / WhatsApp *' },
    'form.message': { pt: 'Mensagem (opcional)', en: 'Message (optional)' },
    'form.send': { pt: 'Enviar no WhatsApp', en: 'Send on WhatsApp' },
    'form.select': { pt: 'Selecciona...', en: 'Select...' },

    /* ---------- About body ---------- */
    'about.story.h2': { pt: 'A nossa história', en: 'Our story' },
    'about.story.p1': {
      pt: 'A Wakanda Training nasceu da paixão pelo high performance e da vontade de criar um espaço onde qualquer pessoa, independentemente do nível, possa evoluir com disciplina, acompanhamento real e uma comunidade que apoia.',
      en: 'Wakanda Training was born from a passion for high performance and the drive to build a space where anyone, at any level, can grow with discipline, real coaching and a supportive community.'
    },
    'about.story.p2': {
      pt: 'Com 6 anos de existência e a experiência de 15 anos do Coach Wilson Benjamim no mundo fitness, transformámos um armazém em Luanda num verdadeiro templo de treino.',
      en: 'With 6 years of history and Coach Wilson Benjamim’s 15 years in fitness, we turned a warehouse in Luanda into a true training temple.'
    },
    'about.story.p3': {
      pt: 'Aqui não se trata apenas de números na balança ou de carga na barra. Trata-se de construir hábitos, recuperar autoestima e viver com mais energia.',
      en: 'Here it’s not only about scale numbers or load on the bar. It’s about building habits, reclaiming confidence and living with more energy.'
    },
    'about.values.h2': { pt: 'O que nos move', en: 'What drives us' },
    'about.v.discipline': { pt: 'Disciplina', en: 'Discipline' },
    'about.v.discipline.p': {
      pt: 'Resultados vêm de consistência, não de motivação passageira.',
      en: 'Results come from consistency, not fleeting motivation.'
    },
    'about.v.community': { pt: 'Comunidade', en: 'Community' },
    'about.v.community.p': {
      pt: 'Treinas ao lado de pessoas reais com objetivos reais. Ninguém fica para trás.',
      en: 'You train next to real people with real goals. No one is left behind.'
    },
    'about.v.overcome': { pt: 'Superação', en: 'Growth' },
    'about.v.overcome.p': {
      pt: 'O desafio não é contra quem treina ao teu lado. É contra aquilo que ontem te impediu de avançar.',
      en: 'The challenge isn’t the person next to you. It’s whatever stopped you yesterday.'
    },
    'about.v.health': { pt: 'Saúde integral', en: 'Full health' },
    'about.v.health.p': {
      pt: 'Físico, mental e emocional. Apoiamos a pessoa completa.',
      en: 'Physical, mental and emotional. We support the whole person.'
    },
    'about.team.h2': { pt: 'A nossa equipa', en: 'Our team' },
    'about.team.lead': {
      pt: 'Coaches dedicados a acompanhar a tua evolução todos os dias.',
      en: 'Coaches dedicated to your progress every day.'
    },
    'about.team.note': {
      pt: 'Nomes e especialidades podem ser atualizados com os dados oficiais da equipa.',
      en: 'Names and specialties can be updated with the official team details.'
    },
    'about.space.h2': { pt: 'O espaço', en: 'The space' },
    'about.space.lead': {
      pt: 'Um armazém transformado em high performance.',
      en: 'A warehouse turned into high performance.'
    },
    'about.space.p': {
      pt: 'Localizado na Rua do BFA, defronte ao Condomínio Ville Vermont, o nosso espaço mantém a identidade industrial: estrutura metálica, ambiente autêntico e energia pura de treino. Equipamentos completos para CrossFit, Hyrox, Musculação, Kickboxing e muito mais.',
      en: 'On Rua do BFA, opposite Ville Vermont Condo, our space keeps its industrial identity: steel structure, authentic atmosphere and pure training energy. Full equipment for CrossFit, Hyrox, strength, Kickboxing and more.'
    },
    'about.space.maps': { pt: 'Ver localização no Maps', en: 'View location on Maps' },
    'about.cta.h2': { pt: 'Vem viver a experiência', en: 'Come live the experience' },
    'about.cta.p': {
      pt: 'Aula experimental gratuita. Sem compromisso. Só a vontade de começar.',
      en: 'Free trial class. No commitment. Just the will to start.'
    },
    'about.cta.btn': { pt: 'Agendar aula experimental', en: 'Book a trial class' },

    /* ---------- Modalities body ---------- */
    'mod.hyrox.p': {
      pt: 'Resistência, força e performance.',
      en: 'Endurance, strength and performance.'
    },
    'mod.crossfit.p': {
      pt: 'Força, resistência e performance. Programação completa, dinâmica e desafiante, respeitando a progressão de cada atleta.',
      en: 'Strength, endurance and performance. Complete, dynamic programming that respects each athlete’s progress.'
    },
    'mod.musc.p': {
      pt: 'Estrutura completa, equipamentos de qualidade e acompanhamento profissional.',
      en: 'Full structure, quality equipment and professional coaching.'
    },
    'mod.kick.p': {
      pt: 'Disciplina, autocontrolo e evolução.',
      en: 'Discipline, self-control and progress.'
    },
    'mod.zumba.p': {
      pt: 'Energia, ritmo e bem-estar.',
      en: 'Energy, rhythm and well-being.'
    },
    'mod.kids.p': {
      pt: 'Movimento, disciplina, confiança e futuro. Pequenos grandes atletas.',
      en: 'Movement, discipline, confidence and future. Little great athletes.'
    },
    'mod.bjj.p': {
      pt: 'Disciplina, respeito e evolução. Para crianças e adultos.',
      en: 'Discipline, respect and progress. For kids and adults.'
    },
    'mod.judo.p': {
      pt: 'Disciplina, respeito e evolução. Para crianças e adultos.',
      en: 'Discipline, respect and progress. For kids and adults.'
    },
    'mod.rg.p': {
      pt: 'Disciplina, elegância e confiança em cada movimento.',
      en: 'Discipline, elegance and confidence in every movement.'
    },
    'mod.wl.p': {
      pt: 'Força, técnica e evolução.',
      en: 'Strength, technique and progress.'
    },
    'mod.gap.p': {
      pt: 'Glúteos, Abdómen e Pernas. Força, tonificação e resultados.',
      en: 'Glutes, Abs and Legs. Strength, toning and results.'
    },
    'mod.name.judo': { pt: 'Judô', en: 'Judo' },
    'mod.name.bjj': { pt: 'Jiu Jitsu Brasileiro', en: 'Brazilian Jiu Jitsu' },
    'mod.name.rg': { pt: 'Ginástica Rítmica', en: 'Rhythmic Gymnastics' },
    'mod.name.musc': { pt: 'Musculação', en: 'Strength' },
    'mod.enroll': { pt: 'Inscrever-me', en: 'Join' },
    'mod.musc': { pt: 'Musculação', en: 'Strength training' },

    'mod.sched.hyrox': {
      pt: 'Segunda a Sexta: 05h00 · 06h00 · 07h00 · 08h00 · 09h00<br>Sábados: 07h00',
      en: 'Monday to Friday: 05:00 · 06:00 · 07:00 · 08:00 · 09:00<br>Saturdays: 07:00'
    },
    'mod.sched.cf': {
      pt: 'Segunda a Sexta: 17h00 · 18h00 · 19h00 · 20h00<br>Sábados: 09h00 · 11h00',
      en: 'Monday to Friday: 17:00 · 18:00 · 19:00 · 20:00<br>Saturdays: 09:00 · 11:00'
    },
    'mod.sched.musc': {
      pt: 'Segunda a Sexta: 05h00 às 21h00<br>Sábados e Domingos: 07h00 às 14h00',
      en: 'Monday to Friday: 05:00 to 21:00<br>Saturdays and Sundays: 07:00 to 14:00'
    },
    'mod.sched.kb': {
      pt: 'Terças e Quintas: 18h30–19h30 | 19h30–20h30<br>Sábados: 08h30–09h30 | 10h30–11h30',
      en: 'Tuesdays and Thursdays: 18:30–19:30 | 19:30–20:30<br>Saturdays: 08:30–09:30 | 10:30–11:30'
    },
    'mod.sched.judo': {
      pt: 'Terças e Quintas: 17h30–18h30',
      en: 'Tuesdays and Thursdays: 17:30–18:30'
    },
    'mod.sched.bjj': {
      pt: 'Segunda, Quarta e Sexta: 09h00–10h00 | 16h30–17h30',
      en: 'Monday, Wednesday and Friday: 09:00–10:00 | 16:30–17:30'
    },
    'mod.sched.kids': {
      pt: 'Segunda a Sexta: 16h00–17h00<br>Sábados: 08h00–09h00',
      en: 'Monday to Friday: 16:00–17:00<br>Saturdays: 08:00–09:00'
    },
    'mod.sched.zumba': {
      pt: 'Segundas, Quartas e Sextas: 19h00',
      en: 'Mondays, Wednesdays and Fridays: 19:00'
    },
    'mod.sched.rg': {
      pt: 'Terças e Quintas: 16h30–17h30<br>Sábados: 10h30–12h00',
      en: 'Tuesdays and Thursdays: 16:30–17:30<br>Saturdays: 10:30–12:00'
    },
    'mod.sched.wl': {
      pt: 'Sábados: 10h00–11h00',
      en: 'Saturdays: 10:00–11:00'
    },
    'mod.sched.gap': {
      pt: 'Sábados: 08h00–09h00',
      en: 'Saturdays: 08:00–09:00'
    },

    'mod.form.mod.label': { pt: 'Modalidade *', en: 'Program *' },
    'mod.form.topic.prices': { pt: 'Preços', en: 'Pricing' },
    'mod.form.topic.sched': { pt: 'Horários', en: 'Schedule' },
    'mod.form.topic.trial': { pt: 'Aula experimental', en: 'Trial class' },
    'mod.form.topic.level': { pt: 'Nível / para principiantes', en: 'Level / for beginners' },
    'mod.form.topic.other': { pt: 'Outro', en: 'Other' },
    'mod.form.unsure': { pt: 'Ainda não sei', en: 'Not sure yet' },
    'mod.ph.name': { pt: 'O teu nome', en: 'Your name' },
    'mod.ph.msg': { pt: 'A tua dúvida...', en: 'Your question...' },

    /* ---------- Pricing body ---------- */
    'price.group.h2': { pt: 'Aulas de grupo', en: 'Group classes' },
    'price.group.lead': {
      pt: 'Um pack mensal = quantas vezes por semana queres treinar. Validade 30 dias. As aulas não acumulam para o mês seguinte.',
      en: 'A monthly pack = how many times per week you want to train. 30-day validity. Classes do not roll over to the next month.'
    },
    'price.jump.group': { pt: 'Aulas de grupo', en: 'Group classes' },
    'price.jump.pt': { pt: 'Treino personalizado', en: 'Personal training' },
    'price.jump.wilson': { pt: 'Coach Wilson', en: 'Coach Wilson' },
    'price.jump.pay': { pt: 'Pagamento', en: 'Payment' },

    'price.sub.enroll': { pt: 'Inscrição e aulas avulsas', en: 'Enrollment & drop-in classes' },
    'price.enroll': { pt: 'Inscrição', en: 'Enrollment' },
    'price.enroll.note': { pt: 'Nova inscrição · uma vez (renovável após 90 dias)', en: 'New enrollment · one-time (renewable after 90 days)' },
    'price.reenroll': { pt: 'Reinscrição', en: 'Re-enrollment' },
    'price.reenroll.note': { pt: 'Voltar após período de inactividade', en: 'Return after a period of inactivity' },
    'price.drop.member': { pt: 'Aula avulsa · membro', en: 'Drop-in · member' },
    'price.drop.member.note': { pt: 'Membro do ginásio · 1 aula / 1 dia', en: 'Gym member · 1 class / 1 day' },
    'price.drop.visitor': { pt: 'Aula avulsa · visitante', en: 'Drop-in · visitor' },
    'price.drop.visitor.note': { pt: 'Visitante · 1 aula / 1 dia', en: 'Visitor · 1 class / 1 day' },
    'price.btn.enroll': { pt: 'Inscrever-me', en: 'Join' },
    'price.btn.reenroll': { pt: 'Reinscrever-me', en: 'Re-enroll' },
    'price.btn.class': { pt: 'Quero esta aula', en: 'I want this class' },
    'price.btn.session': { pt: 'Quero esta sessão', en: 'I want this session' },
    'price.btn.pack': { pt: 'Quero este pack', en: 'I want this pack' },
    'price.btn.enroll.pt': { pt: 'Inscrever-me (PT)', en: 'Join (PT)' },

    'price.sub.packs': { pt: 'Packs mensais — escolhe a frequência', en: 'Monthly packs — choose your frequency' },
    'price.packs.hint': {
      pt: 'O preço é por 30 dias. Quanto mais vezes por semana, melhor o valor por aula.',
      en: 'Price is for 30 days. The more times per week, the better the value per class.'
    },
    'price.freq.1': { pt: '1× / semana', en: '1× / week' },
    'price.freq.2': { pt: '2× / semana', en: '2× / week' },
    'price.freq.3': { pt: '3× / semana', en: '3× / week' },
    'price.freq.4': { pt: '4× / semana', en: '4× / week' },
    'price.freq.5': { pt: '5× / semana', en: '5× / week' },
    'price.freq.6': { pt: '6× / semana', en: '6× / week' },
    'price.freq.7': { pt: '7× / semana', en: '7× / week' },
    'price.meta.4': { pt: '~4 aulas / mês', en: '~4 classes / month' },
    'price.meta.8': { pt: '~8 aulas / mês', en: '~8 classes / month' },
    'price.meta.12': { pt: '~12 aulas / mês', en: '~12 classes / month' },
    'price.meta.16': { pt: '~16 aulas / mês', en: '~16 classes / month' },
    'price.meta.20': { pt: '~20 aulas / mês', en: '~20 classes / month' },
    'price.meta.daily': { pt: 'Treina todos os dias', en: 'Train every day' },
    'price.meta.s4': { pt: '4 sessões / mês', en: '4 sessions / month' },
    'price.meta.s8': { pt: '8 sessões / mês', en: '8 sessions / month' },
    'price.meta.s12': { pt: '12 sessões / mês', en: '12 sessions / month' },
    'price.meta.s16': { pt: '16 sessões / mês', en: '16 sessions / month' },
    'price.meta.s20': { pt: '20 sessões / mês', en: '20 sessions / month' },
    'price.meta.s24': { pt: '24 sessões / mês', en: '24 sessions / month' },
    'price.valid': { pt: 'Validade 30 dias', en: '30-day validity' },
    'price.valid.popular': { pt: 'Validade 30 dias · escolha mais comum', en: '30-day validity · most common choice' },
    'price.valid.best': { pt: 'Validade 30 dias · melhor valor por aula', en: '30-day validity · best value per class' },
    'price.valid.best.pt': { pt: 'Validade 30 dias · melhor preço por sessão', en: '30-day validity · best price per session' },
    'price.popular': { pt: 'Mais popular', en: 'Most popular' },
    'price.full': { pt: 'Acesso total', en: 'Full access' },
    'price.best': { pt: 'Melhor valor', en: 'Best value' },

    'price.sub.included': { pt: 'O que está incluído', en: 'What is included' },
    'price.included.hint': {
      pt: 'Com qualquer pack de grupo tens acesso a todas estas modalidades:',
      en: 'With any group pack you get access to all these programs:'
    },
    'price.rules.h3': { pt: 'Regras importantes', en: 'Important rules' },
    'price.rules.1': {
      pt: 'O pack é pela <strong>frequência semanal</strong> (1× a 7×). Validade <strong>30 dias</strong>.',
      en: 'The pack is based on <strong>weekly frequency</strong> (1× to 7×). Validity <strong>30 days</strong>.'
    },
    'price.rules.2': {
      pt: 'As aulas <strong>não acumulam</strong> — o que não usares na semana não passa para a seguinte.',
      en: 'Classes <strong>do not roll over</strong> — what you don’t use in the week does not carry to the next.'
    },
    'price.rules.3': {
      pt: 'Mensalidade até ao <strong>dia 5</strong> de cada mês. Depois do dia 5, o pagamento fecha no final do mês.',
      en: 'Membership due by the <strong>5th</strong> of each month. After the 5th, payment closes at the end of the month.'
    },
    'price.rules.4': {
      pt: 'Actualizações de pagamento podem levar até <strong>48 horas</strong> — paga com antecedência.',
      en: 'Payment updates can take up to <strong>48 hours</strong> — pay in advance.'
    },
    'price.rules.5': {
      pt: 'Se estiveres <strong>90 dias</strong> ausente, precisas de renovar a inscrição.',
      en: 'If you are absent for <strong>90 days</strong>, you need to renew enrollment.'
    },
    'price.rules.6': {
      pt: 'Mensalidade expirada ou em dívida: <strong>não podes treinar</strong> até regularizar.',
      en: 'Expired or outstanding membership: <strong>you cannot train</strong> until settled.'
    },
    'price.rules.7': {
      pt: 'Envia o pagamento por WhatsApp com o <strong>comprovativo</strong>.',
      en: 'Send payment via WhatsApp with the <strong>receipt</strong>.'
    },
    'price.hours.label': {
      pt: '<strong>Horário do ginásio:</strong> Seg–Sex 05h00–21h30 · Sáb–Dom 07h00–18h00',
      en: '<strong>Gym hours:</strong> Mon–Fri 05:00–21:30 · Sat–Sun 07:00–18:00'
    },

    'price.pt.h2': { pt: 'Treino personalizado', en: 'Personal training' },
    'price.pt.lead': {
      pt: 'Sessões de 1 hora só contigo e o treinador. Packs válidos 30 dias.',
      en: '1-hour sessions just you and the coach. Packs valid for 30 days.'
    },
    'price.pt.sub.enroll': { pt: 'Inscrição e sessão avulsa', en: 'Enrollment & single session' },
    'price.pt.session.member': { pt: 'Sessão avulsa · membro', en: 'Single session · member' },
    'price.pt.session.member.note': { pt: 'Membro do ginásio · 1 hora', en: 'Gym member · 1 hour' },
    'price.pt.session.visitor': { pt: 'Sessão avulsa · visitante', en: 'Single session · visitor' },
    'price.pt.session.visitor.note': { pt: 'Visitante · 1 hora', en: 'Visitor · 1 hour' },
    'price.pt.sub.packs': { pt: 'Packs mensais de PT', en: 'Monthly PT packs' },
    'price.pt.packs.hint': {
      pt: 'Mais sessões por semana = melhor preço por sessão.',
      en: 'More sessions per week = better price per session.'
    },
    'price.pt.rules.h3': { pt: 'Regras do PT', en: 'PT rules' },
    'price.pt.rules.1': {
      pt: 'Os packs valem <strong>30 dias</strong>. Se a mensalidade for carregada a tempo, as sessões são creditadas.',
      en: 'Packs are valid for <strong>30 days</strong>. If membership is paid on time, sessions are credited.'
    },
    'price.pt.rules.2': {
      pt: 'Actualizações de pagamento até <strong>48 horas</strong>.',
      en: 'Payment updates up to <strong>48 hours</strong>.'
    },
    'price.pt.rules.3': {
      pt: 'Após <strong>90 dias</strong> ausente, renova a inscrição.',
      en: 'After <strong>90 days</strong> absent, renew enrollment.'
    },
    'price.pt.rules.4': {
      pt: 'Mensalidade expirada ou em dívida: <strong>sem sessão</strong> até regularizar.',
      en: 'Expired or outstanding membership: <strong>no session</strong> until settled.'
    },
    'price.pt.rules.5': {
      pt: 'Pagamento por WhatsApp com comprovativo.',
      en: 'Payment via WhatsApp with receipt.'
    },

    'price.wilson.h2': {
      pt: 'Aulas personalizadas presenciais · Coach Wilson',
      en: 'In-person personal sessions · Coach Wilson'
    },
    'price.wilson.lead': {
      pt: 'Sessões individuais de 1 hora com o Coach Wilson. Packs válidos 30 dias. Disponível no ginásio ou com deslocação.',
      en: '1-hour individual sessions with Coach Wilson. Packs valid 30 days. Available at the gym or with travel.'
    },
    'price.wilson.sub.fees': {
      pt: 'Inscrição, avaliação e deslocação',
      en: 'Enrollment, assessment & travel'
    },
    'price.wilson.enroll.note': {
      pt: 'Membership · renovável após 90 dias',
      en: 'Membership · renewable after 90 days'
    },
    'price.wilson.assess': { pt: 'Avaliação física', en: 'Physical assessment' },
    'price.wilson.assess.note': {
      pt: 'Assessment · opcional no início',
      en: 'Assessment · optional at the start'
    },
    'price.wilson.travel': { pt: 'Taxa de deslocação', en: 'Travel fee' },
    'price.wilson.travel.note': {
      pt: 'Talatona & Patriotas 50.000 · Cidade 100.000',
      en: 'Talatona & Patriotas 50.000 · City 100.000'
    },
    'price.wilson.sub.packs': {
      pt: 'Packs mensais · sessões individuais',
      en: 'Monthly packs · individual sessions'
    },
    'price.wilson.packs.hint': {
      pt: 'Frequência semanal · validade 30 dias. Quanto mais sessões, melhor o valor por sessão.',
      en: 'Weekly frequency · 30-day validity. More sessions = better price per session.'
    },
    'price.wilson.sub.drop': {
      pt: 'Sessão avulsa · 1 hora',
      en: 'Single session · 1 hour'
    },
    'price.wilson.drop.int': { pt: 'Sessão — Interno', en: 'Session — Member' },
    'price.wilson.drop.int.note': {
      pt: 'Atleta inscrito · 1 hora',
      en: 'Enrolled athlete · 1 hour'
    },
    'price.wilson.drop.ext': { pt: 'Sessão — Externo', en: 'Session — Visitor' },
    'price.wilson.drop.ext.note': {
      pt: 'Atleta visitante · 1 hora',
      en: 'Visitor athlete · 1 hour'
    },
    'price.wilson.rules.h3': { pt: 'Regras · Coach Wilson', en: 'Rules · Coach Wilson' },
    'price.wilson.rules.1': {
      pt: 'Os packs continuam com validade de <strong>30 dias</strong> e, caso a mensalidade seja carregada, as aulas serão acrescentadas.',
      en: 'Packs remain valid for <strong>30 days</strong>; if membership is topped up, sessions are added.'
    },
    'price.wilson.rules.2': {
      pt: 'As actualizações dos pagamentos levam até <strong>48 horas</strong> — faça o pagamento com bastante antecedência.',
      en: 'Payment updates take up to <strong>48 hours</strong> — pay well in advance.'
    },
    'price.wilson.rules.3': {
      pt: 'O atleta que estiver <strong>90 dias</strong> ausente terá de renovar a sua taxa de membro (inscrição).',
      en: 'Athletes absent for <strong>90 days</strong> must renew their membership fee (enrollment).'
    },
    'price.wilson.rules.4': {
      pt: 'Quem tiver a mensalidade expirada ou dívida no aplicativo <strong>não poderá fazer a aula</strong>.',
      en: 'Anyone with expired membership or outstanding balance in the app <strong>cannot take the session</strong>.'
    },
    'price.wilson.rules.5': {
      pt: 'Os pagamentos devem ser sempre enviados por WhatsApp ao ginásio, em anexo com o comprovativo/PDF.',
      en: 'Payments must always be sent by WhatsApp to the gym, with the receipt/PDF attached.'
    },

    'price.pay.h2': { pt: 'Pagamento', en: 'Payment' },
    'price.pay.lead': {
      pt: 'Transfere e envia o comprovativo no WhatsApp. Sem comprovativo, o acesso não é actualizado.',
      en: 'Transfer and send the receipt on WhatsApp. Without a receipt, access is not updated.'
    },
    'price.pay.iban': { pt: 'IBAN', en: 'IBAN' },
    'price.pay.copy.iban': { pt: 'Copiar IBAN', en: 'Copy IBAN' },
    'price.pay.copy.num': { pt: 'Copiar número', en: 'Copy number' },
    'price.pay.copied': { pt: 'Copiado', en: 'Copied' },
    'price.pay.holder': {
      pt: 'Titular: Corpos Malhados — Prestação de Serviços, Lda',
      en: 'Account holder: Corpos Malhados — Prestação de Serviços, Lda'
    },
    'price.pay.number': { pt: 'Número', en: 'Number' },
    'price.pay.receipt': { pt: 'Após pagar, envia o comprovativo:', en: 'After paying, send the receipt:' },
    'price.pay.paypay.merchant': {
      pt: 'Corpos Malhados Prestação de Serviços (SU), Lda',
      en: 'Corpos Malhados Prestação de Serviços (SU), Lda'
    },
    'price.pay.open.wa': { pt: 'Abrir WhatsApp', en: 'Open WhatsApp' },
    'price.faq.h3': { pt: 'Perguntas rápidas', en: 'Quick questions' },
    'price.faq.1': {
      pt: '<strong>As aulas acumulam?</strong> Não. O que não usares na semana não passa para a seguinte.',
      en: '<strong>Do classes roll over?</strong> No. What you don’t use in the week does not carry to the next.'
    },
    'price.faq.2': {
      pt: '<strong>Até quando pago?</strong> Idealmente até ao dia 5. Depois, o pagamento fecha no final do mês.',
      en: '<strong>When is payment due?</strong> Ideally by the 5th. After that, payment closes at the end of the month.'
    },
    'price.faq.3': {
      pt: '<strong>E se faltar?</strong> A aula não usada não é transferida. O pack continua válido 30 dias.',
      en: '<strong>What if I miss a class?</strong> The unused class is not transferred. The pack remains valid for 30 days.'
    },
    'price.faq.4': {
      pt: '<strong>Quanto tempo demora a activar?</strong> Até 48 horas após enviares o comprovativo.',
      en: '<strong>How long to activate?</strong> Up to 48 hours after you send the receipt.'
    },
    'price.ready.h2': { pt: 'Pronto para começar?', en: 'Ready to start?' },
    'price.ready.p': {
      pt: 'Escolhe o pack, paga e envia o comprovativo — ou fala connosco se tiveres dúvidas.',
      en: 'Choose the pack, pay and send the receipt — or message us if you have questions.'
    },
    'price.ready.enroll': { pt: 'Inscrever-me', en: 'Join' },
    'price.ready.wa': { pt: 'WhatsApp', en: 'WhatsApp' },

    /* ---------- Schedule body ---------- */
    'sch.jump.hc': { pt: 'Hyrox & CrossFit', en: 'Hyrox & CrossFit' },
    'sch.jump.musc': { pt: 'Musculação', en: 'Strength' },
    'sch.jump.other': { pt: 'Outras modalidades', en: 'Other programs' },

    'sch.hc.h2': { pt: 'Hyrox & CrossFit', en: 'Hyrox & CrossFit' },
    'sch.hc.lead': { pt: 'Horários oficiais · aulas de 60 minutos', en: 'Official times · 60-minute classes' },
    'sch.musc.h2': { pt: 'Musculação', en: 'Strength training' },
    'sch.musc.lead': { pt: 'Força · Saúde · Disciplina · Resultados', en: 'Strength · Health · Discipline · Results' },
    'sch.other.h2': { pt: 'Outras modalidades', en: 'Other programs' },
    'sch.other.lead': { pt: 'Horários por dia da semana', en: 'Times by day of the week' },

    'sch.day.weekdays': { pt: 'Segunda a sexta', en: 'Monday to Friday' },
    'sch.day.sat': { pt: 'Sábados', en: 'Saturdays' },
    'sch.day.sat.sun': { pt: 'Sábados e domingos', en: 'Saturdays and Sundays' },
    'sch.day.tue.thu': { pt: 'Terças e quintas', en: 'Tuesdays and Thursdays' },
    'sch.day.tue.thu.alt': { pt: 'Terça e Quinta', en: 'Tuesday and Thursday' },
    'sch.day.mwf': { pt: 'Segunda, quarta e sexta', en: 'Monday, Wednesday and Friday' },
    'sch.day.mwf.alt': { pt: 'Segundas, quartas e sextas', en: 'Mondays, Wednesdays and Fridays' },
    'sch.day.sat.one': { pt: 'Sábado', en: 'Saturday' },

    'sch.tag.hyrox': { pt: 'Resistência · Força · Performance', en: 'Endurance · Strength · Performance' },
    'sch.tag.cf': { pt: 'Disciplina · Comunidade · Resultados', en: 'Discipline · Community · Results' },
    'sch.tag.kb': { pt: 'Disciplina · Autocontrolo · Evolução', en: 'Discipline · Self-control · Progress' },
    'sch.tag.judo': { pt: 'Disciplina · Respeito · Evolução · Crianças e adultos', en: 'Discipline · Respect · Progress · Kids and adults' },
    'sch.tag.bjj': { pt: 'Disciplina · Respeito · Evolução · Crianças e adultos', en: 'Discipline · Respect · Progress · Kids and adults' },
    'sch.tag.kids': { pt: 'Movimento · Disciplina · Confiança', en: 'Movement · Discipline · Confidence' },
    'sch.tag.zumba': { pt: 'Energia · Ritmo · Bem-estar', en: 'Energy · Rhythm · Well-being' },
    'sch.tag.rg': { pt: 'Disciplina · Elegância · Confiança', en: 'Discipline · Elegance · Confidence' },
    'sch.tag.wl': { pt: 'Força · Técnica · Evolução', en: 'Strength · Technique · Progress' },
    'sch.tag.gap': { pt: 'Glúteos · Abdómen · Pernas', en: 'Glutes · Abs · Legs' },

    'sch.name.musc': { pt: 'Musculação', en: 'Strength' },
    'sch.name.judo': { pt: 'Judô', en: 'Judo' },
    'sch.name.rg': { pt: 'Ginástica Rítmica', en: 'Rhythmic Gymnastics' },

    'sch.range.musc.wd': { pt: '05h00 às 21h00', en: '05:00 to 21:00' },
    'sch.range.musc.we': { pt: '07h00 às 14h00', en: '07:00 to 14:00' },

    'sch.footnote': {
      pt: 'Horários oficiais Wakanda Training (posters). Confirma sempre no WhatsApp em caso de feriados ou alterações.',
      en: 'Official Wakanda Training times (posters). Always confirm on WhatsApp for holidays or changes.'
    },

    'sch.cf.h2': { pt: 'CrossFit & Hyrox', en: 'CrossFit & Hyrox' },
    'sch.cf.lead': { pt: 'Actualizado · Head Coach Wilson Benjamim', en: 'Updated · Head Coach Wilson Benjamim' },
    'sch.weekdays': { pt: 'Segunda a Sexta', en: 'Monday to Friday' },
    'sch.weekend': { pt: 'Sábados e Feriados', en: 'Saturdays & holidays' },
    'sch.other': { pt: 'Outras modalidades', en: 'Other programs' },
    'sch.hours.note': {
      pt: 'Horário de funcionamento: Seg–Sex 5h00–21h30 · Sáb/Dom 7h00–13h00.',
      en: 'Opening hours: Mon–Fri 5:00–21:30 · Sat/Sun 7:00–13:00.'
    },

    /* ---------- Contact body ---------- */
    'contact.talk.p': {
      pt: 'Preferimos WhatsApp para respostas rápidas. Podes agendar aula experimental, pedir informações sobre o Gordus Project ou qualquer modalidade.',
      en: 'We prefer WhatsApp for fast replies. Book a trial class or ask about Gordus Project or any program.'
    },
    'contact.space.p': {
      pt: 'O espaço é um armazém industrial adaptado, um ambiente autêntico de high performance.',
      en: 'The space is a converted industrial warehouse: authentic high-performance energy.'
    },
    'contact.phone': { pt: 'Telefone / WhatsApp', en: 'Phone / WhatsApp' },
    'contact.email': { pt: 'Email', en: 'Email' },
    'contact.social': { pt: 'Redes', en: 'Social' },
    'contact.express': { pt: 'Nº Express / Transferência rápida', en: 'Express / fast transfer number' },
    'contact.paypay.p': {
      pt: 'Pede o QR no WhatsApp para pagar.',
      en: 'Ask for the QR on WhatsApp to pay.'
    },
    'contact.quick.p': {
      pt: 'Clica e a conversa no WhatsApp já começa com o texto certo.',
      en: 'Tap and WhatsApp opens with the right message ready.'
    },

    /* ---------- Shop body ---------- */
    'shop.apparel': { pt: 'Vestuário', en: 'Apparel' },
    'shop.accessories': { pt: 'Acessórios de Treino', en: 'Training accessories' },
    'shop.cart.title': { pt: 'O teu carrinho', en: 'Your cart' },
    'shop.cart.view': { pt: 'Ver carrinho', en: 'View cart' },
    'shop.cart.checkout': { pt: 'Finalizar encomenda', en: 'Checkout' },
    'shop.cart.clear': { pt: 'Limpar carrinho', en: 'Clear cart' },
    'checkout.h1': { pt: 'Checkout', en: 'Checkout' },
    'checkout.lead': {
      pt: 'Confirma os produtos e envia a encomenda via WhatsApp.',
      en: 'Confirm your products and send the order via WhatsApp.'
    },
    'checkout.empty': { pt: 'O teu carrinho está vazio.', en: 'Your cart is empty.' },
    'checkout.back': { pt: 'Voltar à loja', en: 'Back to shop' },
    'checkout.summary': { pt: 'Resumo da encomenda', en: 'Order summary' },
    'checkout.details': { pt: 'Dados da encomenda', en: 'Order details' },
    'checkout.name': { pt: 'Nome *', en: 'Name *' },
    'checkout.phone': { pt: 'Telefone / WhatsApp *', en: 'Phone / WhatsApp *' },
    'checkout.note': { pt: 'Nota (opcional)', en: 'Note (optional)' },
    'checkout.hint': {
      pt: 'A encomenda é confirmada no WhatsApp. Disponibilidade e pagamento combinados directamente.',
      en: 'The order is confirmed on WhatsApp. Availability and payment are arranged directly.'
    },
    'checkout.continue': { pt: 'Continuar a comprar', en: 'Continue shopping' },
    'shop.size': { pt: 'Tamanho', en: 'Size' },
    'shop.qty': { pt: 'Qtd', en: 'Qty' },

    /* ---------- Shared CTAs ---------- */
    'cta.enroll': { pt: 'Inscrever-me', en: 'Join' },
    'cta.whatsapp': { pt: 'WhatsApp', en: 'WhatsApp' },
    'cta.learn': { pt: 'Saber mais', en: 'Learn more' },
    'cta.book': { pt: 'Reservar vaga', en: 'Book a spot' },
    'cta.trial': { pt: 'Aula experimental grátis', en: 'Free trial class' },

    /* ---------- Projects / results short ---------- */
    'proj.included': { pt: 'O que está incluído', en: "What's included" },
    'proj.invest': { pt: 'Investimento', en: 'Investment' },
    'proj.payment': { pt: 'Pagamento único • Vagas limitadas', en: 'One-time payment • Limited spots' },
    'res.share.h2': { pt: 'Partilha a tua evolução', en: 'Share your progress' },
    'res.next.h2': { pt: 'A tua história pode ser a próxima', en: 'Your story could be next' },


    /* ---------- Days / schedule labels ---------- */

    /* ---------- Polish pass ---------- */
    'home.mod.kids': { pt: 'Coordenação e espírito de equipa', en: 'Coordination and teamwork' },
    'contact.banks.lead2': {
      pt: 'Corpos Malhados Prestação de Serviços, Lda · envia comprovativo no WhatsApp',
      en: 'Corpos Malhados Prestação de Serviços, Lda · send the receipt on WhatsApp'
    },
    'contact.quick.trial': { pt: 'Aula Experimental', en: 'Trial class' },
    'sch.th.time': { pt: 'Horário', en: 'Time' },
    'sch.th.duration': { pt: 'Duração', en: 'Duration' },
    'sch.cta.enroll': { pt: 'Inscrever-me', en: 'Join' },
    'sch.cta.trial': { pt: 'Aula experimental', en: 'Trial class' },
    'enroll.form.h2': { pt: 'Pedido de inscrição', en: 'Enrollment request' },
    'enroll.aside': {
      pt: 'Treino com acompanhamento real. Escolhe a modalidade e confirma a vaga no WhatsApp.',
      en: 'Training with real coaching. Choose a program and confirm your spot on WhatsApp.'
    },
    'enroll.info.h2': { pt: 'Só queres informação?', en: 'Just looking for info?' },
    'enroll.info.mod': { pt: 'Perguntar sobre modalidades', en: 'Ask about programs' },
    'enroll.info.ev': { pt: 'Perguntar sobre eventos', en: 'Ask about events' },
    'shop.acc.lead': {
      pt: 'Bandas, gloves, ligaduras e cordas para elevar o teu treino.',
      en: 'Bands, gloves, wraps and ropes to level up your training.'
    },
    'shop.checkout': { pt: 'Enviar encomenda via WhatsApp', en: 'Send order via WhatsApp' },
    'mod.form.subject': { pt: 'O que queres saber? *', en: 'What do you want to know? *' },
    'mod.form.note': { pt: 'Para te inscreveres de vez, usa a página', en: 'To enroll for good, use the' },
    'mod.form.send': { pt: 'Enviar pergunta no WhatsApp', en: 'Send question on WhatsApp' },
    'mod.start.h2': { pt: 'Não sabes por onde começar?', en: 'Not sure where to start?' },
    'mod.start.p': {
      pt: 'Agenda uma aula experimental gratuita ou formaliza a inscrição.',
      en: 'Book a free trial class or complete enrollment.'
    },
    'mod.start.enroll': { pt: 'Quero inscrever-me', en: 'I want to join' },
    'mod.start.trial': { pt: 'Aula experimental', en: 'Trial class' },
    'proj.dates': { pt: 'Operação Dezembro • 21 Set → 21 Dez 2026', en: 'Operation December • 21 Sep → 21 Dec 2026' },
    'proj.inc1': { pt: '✓ Programa online com aulas', en: '✓ Online program with classes' },
    'proj.inc2': { pt: '✓ Corrida todas as quartas', en: '✓ Run every Wednesday' },
    'proj.inc3': { pt: '✓ Aula em grupo aos sábados', en: '✓ Group class on Saturdays' },
    'proj.inc4': { pt: '✓ Acompanhamento durante os 90 dias', en: '✓ Support throughout the 90 days' },
    'proj.inc5': { pt: '✓ Bónus: Programa Especial Quadras Festivas (Dez–Jan) GRATUITO', en: '✓ Bonus: Holiday program (Dec–Jan) FREE' },
    'proj.full.lead': { pt: 'A jornada completa de transformação.', en: 'The full transformation journey.' },
    'proj.phase2': { pt: 'Fase 2: Transformação (Meses 3-4)', en: 'Phase 2: Transformation (Months 3-4)' },
    'proj.prize': {
      pt: 'Após 6 meses de disciplina: 1 milhão de Kwanzas para o homem e 1 milhão para a mulher + ofertas de patrocinadores.',
      en: 'After 6 months of discipline: 1 million Kwanzas for the top man and 1 million for the top woman + sponsor offers.'
    },
    'proj.criteria': {
      pt: 'Critérios: Carisma, empenho, motivação, resiliência e resultados.',
      en: 'Criteria: Charisma, effort, motivation, resilience and results.'
    },
    'proj.not.only': { pt: 'Não é apenas emagrecimento', en: 'It’s not only weight loss' },
    'proj.start': { pt: 'Começar a minha transformação', en: 'Start my transformation' },
    'res.real.h2': { pt: 'Transformações reais', en: 'Real transformations' },
    'res.real.p': {
      pt: 'Não publicamos números vazios. Publicamos perseverança, disciplina e mudança de vida.',
      en: 'We don’t post empty numbers. We share perseverance, discipline and life change.'
    },
    'res.more': { pt: 'Ver mais histórias', en: 'See more stories' },
    'res.share.p': {
      pt: 'Treinas connosco e tens resultados para mostrar? Fala connosco. A comunidade inspira-se em ti.',
      en: 'Train with us and have results to show? Tell us. The community draws inspiration from you.'
    },
    'res.share.cta': { pt: 'Partilhar a minha história', en: 'Share my story' },
    'form.message': { pt: 'Mensagem (opcional)', en: 'Message (optional)' },
    'form.select': { pt: 'Selecciona...', en: 'Select...' },

    'res.community.h2': { pt: 'O que a comunidade conquista', en: 'What the community achieves' },
    'res.real.lead': {
      pt: 'Antes e depois de membros da tribo. Disciplina, acompanhamento e comunidade.',
      en: 'Before and after from tribe members. Discipline, coaching and community.'
    },
    'res.project.p': {
      pt: 'O projeto prova que, com acompanhamento e comunidade, a transformação é possível.',
      en: 'The project proves that with coaching and community, transformation is possible.'
    },
    'res.gordus.p': {
      pt: 'Participantes que entraram com excesso de peso e saíram com mais saúde, autoestima e uma rotina sustentável.',
      en: 'Participants who started overweight and left with better health, self-esteem and a sustainable routine.'
    },
    'res.gordus.cta': { pt: 'Conhecer o projeto', en: 'Learn about the project' },
    'res.athletes.h3': { pt: 'Atletas da box', en: 'Box athletes' },
    'res.athletes.p': {
      pt: 'Melhorias de força, resistência, composição corporal e, acima de tudo, mentalidade. Quem treina connosco sabe: o verdadeiro prémio é o bem-estar.',
      en: 'Gains in strength, endurance, body composition and, above all, mindset. Anyone who trains with us knows: the real prize is well-being.'
    },
    'res.next.p': {
      pt: 'Se acreditas que podes, já venceste a primeira batalha. Agora é aparecer, treinar, insistir e repetir. O resto constrói-se todos os dias.',
      en: 'If you believe you can, you have already won the first battle. Now show up, train, persist and repeat. The rest is built every day.'
    },
    'res.next.start': { pt: 'Começar agora', en: 'Start now' },
    'res.next.gordus': { pt: 'Ver Gordus Project', en: 'See Gordus Project' },
    'enroll.aside.price': { pt: 'Preçário:', en: 'Pricing:' },
    'enroll.aside.packs': { pt: 'ver packs', en: 'view packs' },
    'enroll.ph.name': { pt: 'Nome por extenso', en: 'Full name' },
    'enroll.ph.address': { pt: 'Ex: Benfica, perto do Ville Vermont', en: 'e.g. Benfica, near Ville Vermont' },
    'enroll.ph.time': { pt: 'Ex: terças 18h30, sábados de manhã...', en: 'e.g. Tuesdays 6:30pm, Saturday mornings...' },
    'enroll.ph.goals': { pt: 'Metas fitness, experiência prévia, dúvidas...', en: 'Fitness goals, prior experience, questions...' },

    'day.mon': { pt: 'Segunda', en: 'Monday' },
    'day.tue': { pt: 'Terça', en: 'Tuesday' },
    'day.wed': { pt: 'Quarta', en: 'Wednesday' },
    'day.thu': { pt: 'Quinta', en: 'Thursday' },
    'day.fri': { pt: 'Sexta', en: 'Friday' },
    'day.sat': { pt: 'Sábado', en: 'Saturday' },
    'day.sun': { pt: 'Domingo', en: 'Sunday' },

    /* ---------- Empresas / Corporate ---------- */
    'corp.h1': { pt: 'Empresas', en: 'Corporate' },
    'corp.lead': {
      pt: 'Team building, eventos corporativos e bem-estar no local de trabalho, com a energia high performance da Wakanda.',
      en: 'Team building, corporate events and workplace wellness, with Wakanda high-performance energy.'
    },
    'corp.intro.h2': { pt: 'Alto desempenho também na empresa', en: 'High performance at work too' },
    'corp.intro.p': {
      pt: 'A Wakanda Training leva disciplina, movimento e espírito de equipa às organizações. Desenhamos activações à medida, na box ou no vosso espaço, para reforçar cultura, saúde e coesão.',
      en: 'Wakanda Training brings discipline, movement and team spirit to organizations. We design tailored activations, at the box or on your premises, to strengthen culture, health and cohesion.'
    },
    'corp.tb.h3': { pt: 'Team Building', en: 'Team Building' },
    'corp.tb.p': {
      pt: 'Desafios em equipa, workouts colaborativos e dinâmicas que unem departamentos. Energia, comunicação e resultados partilhados.',
      en: 'Team challenges, collaborative workouts and dynamics that connect departments. Energy, communication and shared results.'
    },
    'corp.ev.h3': { pt: 'Eventos corporativos', en: 'Corporate events' },
    'corp.ev.p': {
      pt: 'Activação fechada para a vossa empresa: competições amigáveis, challenges, dias de box dedicados e experiências memoráveis para colaboradores e parceiros.',
      en: 'Closed activation for your company: friendly competitions, challenges, dedicated box days and memorable experiences for staff and partners.'
    },
    'corp.gl.h3': { pt: 'Ginástica laboral', en: 'Workplace fitness' },
    'corp.gl.p': {
      pt: 'Sessões curtas no vosso local de trabalho para mobilidade, postura e energia. Menos sedentarismo, mais foco e bem-estar no dia a dia.',
      en: 'Short sessions at your workplace for mobility, posture and energy. Less sedentary time, more focus and day-to-day well-being.'
    },
    'corp.extra.h2': { pt: 'Também podemos incluir', en: 'We can also include' },
    'corp.extra.lead': {
      pt: 'Complementos que reforçam saúde, liderança e conformidade.',
      en: 'Add-ons that strengthen health, leadership and compliance.'
    },
    'corp.palestras.h3': { pt: 'Palestras de saúde e bem-estar', en: 'Health & wellness talks' },
    'corp.palestras.p': {
      pt: 'Temas práticos sobre movimento, hábitos, stress e performance, adaptados à vossa equipa.',
      en: 'Practical topics on movement, habits, stress and performance, tailored to your team.'
    },
    'corp.coaching.h3': { pt: 'Coaching', en: 'Coaching' },
    'corp.coaching.p': {
      pt: 'Acompanhamento para líderes e colaboradores que querem disciplina, mentalidade e resultados consistentes.',
      en: 'Support for leaders and staff who want discipline, mindset and consistent results.'
    },
    'corp.sst.h3': { pt: 'Formação para técnicos de segurança', en: 'Training for safety technicians' },
    'corp.sst.p': {
      pt: 'Formação alinhada com segurança no trabalho e bem-estar físico no ambiente profissional.',
      en: 'Training aligned with workplace safety and physical well-being in the professional environment.'
    },
    'corp.case.tag': { pt: 'Caso recente', en: 'Recent case' },
    'corp.case.h2': { pt: 'G-Corporate Investments', en: 'G-Corporate Investments' },
    'corp.case.lead': {
      pt: 'Team building e activação corporativa organizada pela Wakanda Training.',
      en: 'Team building and corporate activation organized by Wakanda Training.'
    },
    'corp.case.p': {
      pt: 'A Wakanda Training organizou uma experiência de team building para a G-Corporate Investments: movimento, desafios em equipa e o espírito high performance da box, num evento fechado para a empresa.',
      en: 'Wakanda Training organized a team-building experience for G-Corporate Investments: movement, team challenges and the box high-performance spirit, in a closed event for the company.'
    },
    'corp.case.note': {
      pt: 'Galeria do evento — carregue as fotos em Admin → Imagens do site (slots Empresas), depois publique.',
      en: 'Event gallery — upload photos in Admin → Site images (Corporate slots), then publish.'
    },
    'corp.cta.h2': { pt: 'Leve a Wakanda à sua empresa', en: 'Bring Wakanda to your company' },
    'corp.cta.p': {
      pt: 'Conte-nos o objectivo, o número de pessoas e a data pretendida. Montamos a proposta de team building, evento ou ginástica laboral à medida.',
      en: 'Tell us the goal, headcount and preferred date. We build a tailored proposal for team building, events or workplace fitness.'
    },
    'corp.cta.btn': { pt: 'Falar no WhatsApp', en: 'Chat on WhatsApp' },

    /* ---------- SOS / Rebuild ---------- */
    'sos.h1': { pt: 'SOS Wakanda Training', en: 'SOS Wakanda Training' },
    'sos.tag': { pt: 'A comunidade levanta', en: 'The community rises' },
    'sos.lead': {
      pt: 'Um incêndio devastou o nosso espaço e consumiu os equipamentos construídos com tanto esforço. Hoje precisamos de ti para reerguer a Wakanda Training.',
      en: 'A fire devastated our space and consumed the equipment built with so much effort. Today we need you to help rebuild Wakanda Training.'
    },
    'sos.story.h2': { pt: 'O que aconteceu', en: 'What happened' },
    'sos.story.p1': {
      pt: 'No domingo, 6 de dezembro de 2026, um incêndio atingiu o ginásio Wakanda Training, na Estrada Direita do BFA, frente ao condomínio Vila Vermont (Benfica / Talatona).',
      en: 'On Sunday, 6 December 2026, a fire hit the Wakanda Training gym on Estrada Direita do BFA, opposite Vila Vermont (Benfica / Talatona).'
    },
    'sos.story.p2': {
      pt: 'Mais que um ginásio, a Wakanda é família e faz parte da rotina de muitos moradores de Benfica, Talatona e Luanda — um lugar para confraternizar, cuidar da mente, do corpo e da saúde.',
      en: 'More than a gym, Wakanda is family and part of the routine for many people in Benfica, Talatona and Luanda — a place to connect, care for mind, body and health.'
    },
    'sos.story.p3': {
      pt: 'Há poucos dias a comunidade pedia donativos para ajudar outros. Hoje é a nossa vez de estender a mão. Um negócio cai, mas a comunidade levanta.',
      en: 'Only days ago the community was collecting donations to help others. Today it is our turn to reach out. A business may fall, but the community rises.'
    },
    'sos.video.h2': { pt: 'A mensagem da tribo', en: 'The tribe’s message' },
    'sos.audio.h2': { pt: 'Mensagem do William Canadá', en: 'Message from William Canadá' },
    'sos.videos.cta': { pt: 'Ver vídeos', en: 'Watch videos' },
    'sos.donate.h2': { pt: 'Como contribuir', en: 'How to contribute' },
    'sos.donate.lead': {
      pt: 'Qualquer contribuição faz a diferença. Podes transferir, pagar por referência ou usar PayPay. Depois envia o comprovativo pelo formulário ou WhatsApp.',
      en: 'Every contribution counts. You can transfer, pay by reference or use PayPay. Then send the receipt via the form or WhatsApp.'
    },
    'sos.pay.account': { pt: 'Conta / Express', en: 'Account / Express' },
    'sos.pay.holder': { pt: 'Titular', en: 'Account holder' },
    'sos.pay.iban': { pt: 'IBAN (Contribuição bancária)', en: 'IBAN (Bank contribution)' },
    'sos.pay.iban.label': { pt: 'IBAN', en: 'IBAN' },
    'sos.pay.kwik.title': { pt: 'KWIK', en: 'KWIK' },
    'sos.pay.kwik': { pt: 'Código KWIK (USD)', en: 'KWIK code (USD)' },
    'sos.pay.kwik.scan': {
      pt: 'Digitaliza o QR KWIK ou usa o código acima.',
      en: 'Scan the KWIK QR or use the code above.'
    },
    'sos.pay.entity': { pt: 'Entidade', en: 'Entity' },
    'sos.pay.ref': { pt: 'Express', en: 'Express' },
    'sos.pay.paypay': { pt: 'Pagar com PayPay', en: 'Pay with PayPay' },
    'sos.pay.paypay.merchant': {
      pt: 'Corpos Malhados Prestação de Serviços (SU), Lda',
      en: 'Corpos Malhados Prestação de Serviços (SU), Lda'
    },
    'sos.pay.paypay.scan': {
      pt: 'Digitaliza o QR ou abre o botão PayPay no telemóvel.',
      en: 'Scan the QR or open the PayPay button on your phone.'
    },
    'sos.pay.after': {
      pt: 'Após o pagamento, envia o comprovativo no WhatsApp oficial ou preenche o formulário ao lado.',
      en: 'After paying, send the receipt on the official WhatsApp or fill in the form beside this.'
    },
    'sos.form.h2': { pt: 'Confirmar contribuição', en: 'Confirm your contribution' },
    'sos.form.lead': {
      pt: 'Regista a tua ajuda. Podes anexar o comprovativo (imagem ou PDF) ou enviá-lo depois no WhatsApp.',
      en: 'Register your support. You can attach the receipt (image or PDF) or send it later on WhatsApp.'
    },
    'sos.form.name': { pt: 'Nome', en: 'Name' },
    'sos.form.phone': { pt: 'Telefone / WhatsApp', en: 'Phone / WhatsApp' },
    'sos.form.amount': { pt: 'Valor (opcional)', en: 'Amount (optional)' },
    'sos.form.method': { pt: 'Método de pagamento', en: 'Payment method' },
    'sos.form.message': { pt: 'Mensagem (opcional)', en: 'Message (optional)' },
    'sos.form.receipt': { pt: 'Comprovativo (opcional)', en: 'Receipt (optional)' },
    'sos.form.receipt.hint': {
      pt: 'JPG, PNG ou PDF · máx. 8 MB. Podes enviar depois no WhatsApp se preferires.',
      en: 'JPG, PNG or PDF · max 8 MB. You can send it later on WhatsApp if you prefer.'
    },
    'sos.form.receipt.uploading': { pt: 'A carregar comprovativo…', en: 'Uploading receipt…' },
    'sos.form.receipt.ok': { pt: 'Comprovativo anexado.', en: 'Receipt attached.' },
    'sos.form.receipt.fail': {
      pt: 'Não foi possível carregar o ficheiro. Podes enviar o comprovativo no WhatsApp.',
      en: 'Could not upload the file. You can send the receipt on WhatsApp.'
    },
    'sos.form.submit': { pt: 'Enviar e abrir WhatsApp', en: 'Send and open WhatsApp' },
    'sos.form.method.transfer': { pt: 'Transferência bancária', en: 'Bank transfer' },
    'sos.form.method.paypay': { pt: 'PayPay', en: 'PayPay' },
    'sos.form.method.kwik': { pt: 'KWIK', en: 'KWIK' },
    'sos.form.method.multicaixa': { pt: 'Multicaixa (Entidade/Ref)', en: 'Multicaixa (Entity/Ref)' },
    'sos.form.method.other': { pt: 'Outro', en: 'Other' },
    'sos.share.h2': { pt: 'Partilha esta causa', en: 'Share this cause' },
    'sos.share.lead': {
      pt: 'Se não puderes contribuir agora, partilhar já ajuda a chegar mais longe.',
      en: 'If you cannot contribute right now, sharing still helps us reach further.'
    },
    'sos.share.btn': { pt: 'Partilhar no WhatsApp', en: 'Share on WhatsApp' },
    'sos.official': { pt: 'Canais oficiais', en: 'Official channels' },
    'sos.thanks.h2': { pt: 'Obrigado · Progresso', en: 'Thank you · Progress' },
    'sos.thanks.lead': {
      pt: 'Cada contribuição e cada partilha conta. A comunidade está a levantar a Wakanda Training — e vamos documentar o caminho.',
      en: 'Every contribution and every share counts. The community is lifting Wakanda Training — and we will document the journey.'
    },
    'sos.thanks.b1': {
      pt: 'Incêndio no ginásio (6 de dezembro de 2026) — campanha SOS activa.',
      en: 'Gym fire (6 December 2026) — SOS campaign active.'
    },
    'sos.thanks.b2': {
      pt: 'Página de doações e canais oficiais disponíveis para toda a comunidade.',
      en: 'Donation page and official channels available for the whole community.'
    },
    'sos.thanks.b3': {
      pt: 'Próximo: limpeza, avaliação de danos e plano de reequipamento.',
      en: 'Next: clean-up, damage assessment and re-equipment plan.'
    },
    'sos.thanks.b4': {
      pt: 'Actualizações serão partilhadas aqui e nos canais @wakandatraining.',
      en: 'Updates will be shared here and on the @wakandatraining channels.'
    },
    'sos.thanks.close': {
      pt: 'Um negócio cai, mas a comunidade levanta. Obrigado por cada gesto.',
      en: 'A business may fall, but the community rises. Thank you for every gesture.'
    },

    /* SOS — goal / tracker / levels / public list / EU payments / form success */
    'sos.meta.h2': { pt: 'Meta · Progresso · Comunidade', en: 'Goal · Progress · Community' },
    'sos.meta.lead': {
      pt: 'Meta oficial: 500.000.000 Kz. Campanha: 3 meses. Cada contribuição e cada partilha conta.',
      en: 'Official goal: 500.000.000 Kz. campaign: 3 months. Every contribution and every share counts.'
    },
    'sos.meta.raised': { pt: 'Já angariado', en: 'Raised so far' },
    'sos.levels.h3': {
      pt: 'Valores sugeridos de doação',
      en: 'Suggested donation levels'
    },
    'sos.levels.lead': {
      pt: 'Não é preciso ser herói. É preciso sermos muitos e consistentes. Escolhe o nível que fizer sentido para ti.',
      en: 'You do not need to be a hero. We need many people, consistently. Choose the level that fits you.'
    },
    'sos.levels.solidario': { pt: 'Solidário', en: 'Supporter' },
    'sos.levels.regular': { pt: 'Regular', en: 'Regular' },
    'sos.levels.forte': { pt: 'Forte', en: 'Strong' },
    'sos.levels.embaixador': { pt: 'Embaixador', en: 'Ambassador' },
    'sos.elevated.h3': {
      pt: 'Níveis de compromisso elevado',
      en: 'Elevated commitment levels'
    },
    'sos.elevated.lead': {
      pt: 'Para quem quer assumir um papel maior na reconstrução.',
      en: 'For those who want a larger role in the rebuild.'
    },
    'sos.elevated.pilar': { pt: 'Pilar', en: 'Pillar' },
    'sos.elevated.fundacao': { pt: 'Fundação', en: 'Foundation' },
    'sos.elevated.estrutura': { pt: 'Estrutura', en: 'Structure' },
    'sos.elevated.reerguer': { pt: 'Reerguer', en: 'Rebuild' },
    'sos.elevated.lenda': { pt: 'Lenda', en: 'Legend' },
    'sos.list.h3': { pt: 'Lista pública de doações', en: 'Public donation list' },
    'sos.list.lead': {
      pt: 'Transparência total. Nomes ou “Anónimo”. Actualizada quando houver novas confirmações.',
      en: 'Full transparency. Names or “Anonymous”. Updated when new confirmations arrive.'
    },
    'sos.list.who': { pt: 'Quem', en: 'Who' },
    'sos.list.amount': { pt: 'Valor', en: 'Amount' },
    'sos.list.where': { pt: 'Onde', en: 'Where' },
    'sos.list.date': { pt: 'Data', en: 'Date' },
    'sos.list.empty': {
      pt: 'Ainda sem doações confirmadas publicamente',
      en: 'No publicly confirmed donations yet'
    },
    'sos.list.hint': {
      pt: 'Queres aparecer na lista? Indica no formulário ou no WhatsApp. Preferes anónimo? Diz-nos.',
      en: 'Want to appear on the list? Say so in the form or on WhatsApp. Prefer anonymous? Tell us.'
    },
    'sos.pay.wise.title': { pt: 'Wise (Europa)', en: 'Wise (Europe)' },
    'sos.pay.wise.label': { pt: 'Wise', en: 'Wise' },
    'sos.pay.atlantico.title': { pt: 'Atlântico Europa', en: 'Atlântico Europa' },
    'sos.form.method.wise': { pt: 'Wise', en: 'Wise' },
    'sos.form.method.atlantico': { pt: 'Atlântico Europa', en: 'Atlântico Europa' },
    'sos.form.success': {
      pt: 'Obrigado! A tua contribuição foi registada. Abrimos o WhatsApp para confirmares com a equipa.',
      en: 'Thank you! Your contribution was registered. We opened WhatsApp so you can confirm with the team.'
    },
    'sos.form.amount.placeholder': { pt: 'ex: 10.000 KZ', en: 'e.g. 10.000 KZ' },
  };

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
    return DEFAULT_LANG;
  }

  function setLang(lang) {
    if (lang !== 'pt' && lang !== 'en') return;
    localStorage.setItem(STORAGE_KEY, lang);
    applyLanguage(lang);
  }

  function t(key, lang) {
    const entry = translations[key];
    if (!entry) return null;
    return entry[lang] != null ? entry[lang] : entry.pt;
  }

  function applyLanguage(lang) {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt';
    document.documentElement.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key, lang);
      if (val == null) return;
      el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = t(key, lang);
      if (val == null) return;
      el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key, lang);
      if (val == null) return;
      el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      const val = t(key, lang);
      if (val == null) return;
      el.setAttribute('aria-label', val);
    });

    // Toggle UI state
    document.querySelectorAll('.lang-toggle').forEach((wrap) => {
      wrap.querySelectorAll('[data-set-lang]').forEach((btn) => {
        const active = btn.getAttribute('data-set-lang') === lang;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });

    // Optional: page title from data-i18n-title on <title> is awkward; skip
    document.dispatchEvent(new CustomEvent('wakanda:lang', { detail: { lang } }));
  }

  function initLangToggle() {
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        setLang(btn.getAttribute('data-set-lang'));
      });
    });
    applyLanguage(getLang());
  }

  // Expose for main.js (WhatsApp messages, cart labels)
  window.WakandaI18n = {
    getLang,
    setLang,
    t,
    applyLanguage,
    translations,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangToggle);
  } else {
    initLangToggle();
  }
})();
