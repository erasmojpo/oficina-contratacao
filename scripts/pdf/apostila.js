// Monta a versão para leitura: cada passo do roteiro vira uma página fixa de 1600x900.
// Sem banco, sem QR e sem contadores: o que era ao vivo vira explicação, e o gabarito aparece sempre.
(function () {
  const R = window.OFC_ROTEIRO, ATV = window.OFC_ATIVIDADES, GAB = window.OFC_GABARITO, BLOCOS = window.OFC_BLOCOS;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hoje = new Date().toLocaleDateString('pt-BR');

  const vivo = (rot, ...ps) => '<div class="vivo"><div class="rot">' + esc(rot) + '</div>' +
    ps.map(t => '<p>' + t + '</p>').join('') + '</div>';

  // O que cada QR abria durante a oficina.
  const SOBRE_QR = {
    '?t=mural': 'Na tela da oficina havia aqui um QR code que abria o mural de dúvidas no celular, onde cada pessoa escrevia a sua pergunta e votava nas dos outros.',
    'formulario.html': 'Na tela da oficina havia aqui um QR code que abria os dois formulários padrão no celular. O arquivo é distribuído pela DIDEPE às DIACs.'
  };

  function pagina(p, i) {
    const topo = '<div class="t-topo"><div class="esq"><span class="marca">DIDEPE</span>' +
      '<div class="bloco"><b>Bloco ' + p.bloco + '</b>' + esc(BLOCOS[p.bloco]) + '</div></div></div>';
    const rodape = '<div class="t-rodape"><span>' + (i + 1) + ' / ' + R.length + '</span>' +
      '<span class="autoria">Diretoria de Desenvolvimento de Pessoal · DIDEPE/DIGPE/RE · Erasmo José Pereira de Oliveira</span>' +
      '<div class="barra"><i style="width:' + Math.round(100 * (i + 1) / R.length) + '%"></i></div>' +
      '<span class="versao">Versão para leitura · ' + hoje + '</span></div>';
    return '<section class="pg">' + topo + '<div class="t-corpo">' + corpo(p) + '</div>' + rodape + '</section>';
  }

  function corpo(p) {
    if (p.tipo === 'capa') {
      return '<div class="capa"><div class="sup">Encontro de Gestão de Pessoas · IFRN</div>' +
        '<h1>Contratação de professores substitutos e visitantes</h1>' +
        '<p class="promo">Oficina promovida pela <b>Diretoria de Desenvolvimento de Pessoal — DIDEPE/DIGPE/RE</b></p>' +
        '<p class="cond">Condução: <b>Erasmo José Pereira de Oliveira</b><br>Diretor de Desenvolvimento de Pessoal</p>' +
        '<p class="data">17 de novembro de 2026</p></div>';
    }
    if (p.tipo === 'fim') {
      return '<div class="capa"><div class="sup">Obrigado pela participação</div>' +
        '<h1>Na dúvida, consulte a DIDEPE antes de contratar.</h1>' +
        '<p class="promo">Diretoria de Desenvolvimento de Pessoal — DIDEPE/DIGPE/RE</p>' +
        '<p class="data">didepe@ifrn.edu.br</p></div>';
    }
    if (p.tipo === 'slide') {
      const miolo = p.qr
        ? '<div class="com-qr"><div>' + p.html + '</div>' +
          vivo('No celular', SOBRE_QR[p.qr] || 'Um QR code na tela abria esta etapa no celular.') + '</div>'
        : p.html;
      return '<div class="s-titulo">' + esc(p.titulo) + '</div>' +
        '<div class="s-corpo"><div class="s-fit">' + miolo + '</div></div>';
    }
    if (p.tipo === 'cadastro') {
      return '<div class="s-titulo">Cadastro dos participantes</div><div class="momento">' +
        vivo('Momento ao vivo',
          'A tela mostrava um QR code. Cada participante entrava com o <b>primeiro nome</b> e o <b>campus</b>; quem era da Reitoria indicava também o setor. CIS/PCCTAE e CPPD entravam como Reitoria.',
          'O total de conectados e a lista de campi apareciam na tela e cresciam em tempo real, enquanto a sala se acomodava.') + '</div>';
    }
    if (p.tipo === 'mural') {
      return '<div class="s-titulo">Mural de dúvidas</div><div class="momento">' +
        vivo('Momento ao vivo',
          'O mural ficou aberto do começo ao fim da oficina: qualquer pessoa podia enviar uma dúvida pelo celular e votar nas dúvidas já enviadas.',
          'A tela exibia as seis mais votadas, em ordem de votos, e elas eram respondidas nesta altura do roteiro. As dúvidas enviadas ficam registradas para a DIDEPE.') + '</div>';
    }
    if (p.tipo === 'ranking') {
      const t = p.titulo || 'Ranking final';
      return '<div class="s-titulo">' + esc(t) + '</div><div class="momento">' +
        vivo('Momento ao vivo',
          p.top
            ? 'A tela mostrava os cinco primeiros colocados e os cinco campi com melhor média por participante, apurados até este ponto da oficina.'
            : 'A tela mostrava os dez primeiros colocados e os dez campi com melhor média por participante, com a pontuação final da oficina.',
          'Cada acerto valia <b>100 pontos</b>, mais até <b>50 pontos</b> pela rapidez, decrescendo até o fim do tempo do item. O bônus só incidia sobre a resposta certa, e o tempo acumulado era o critério de desempate.') +
        (p.nota ? '<div class="rank-nota">' + esc(p.nota) + '</div>' : '') + '</div>';
    }
    return atividade(p);
  }

  function atividade(p) {
    const a = ATV[p.atividade], it = a.itens[p.item], g = GAB[p.atividade][p.item];
    const rot = esc(a.titulo) + (a.itens.length > 1 ? ' · ' + (p.item + 1) + ' de ' + a.itens.length : '') +
      (g.pontua ? ' · valia pontos' : '');
    let meio;
    if (it.tipo === 'campos') meio = '<div class="caso-t">' + esc(it.pergunta) + '</div><div class="ops muitas">' + opcoes(it, g) + '</div>';
    else if (it.tipo === 'texto') meio = '<div class="perg">' + esc(it.pergunta) + '</div>';
    else meio = '<div class="perg' + (it.pergunta.length > 170 ? ' longa' : '') + '">' + esc(it.pergunta) + '</div>' +
      '<div class="ops' + ((it.opcoes || []).length > 5 ? ' muitas' : '') + '">' + opcoes(it, g) + '</div>';
    const coment = g.comentario ? '<div class="coment">' + esc(g.comentario) + '</div>' : '';
    const lado = it.tipo === 'texto'
      ? vivo('Resposta aberta', 'Cada participante escrevia a sua resposta no celular e a tela ia preenchendo um painel com as contribuições recebidas. Elas ficam registradas para a DIDEPE.')
      : vivo('Como era ao vivo',
          'Um QR code abria a pergunta no celular. A tela mostrava quantas respostas tinham chegado e o tempo restante — <b>' + g.tempo + ' segundos</b> para este item.',
          'Só depois do tempo a tela revelava a resposta certa e a distribuição dos votos. Aqui a resposta já aparece marcada.');
    return '<div class="atv"><div class="esq"><div class="rot">' + rot + '</div>' + meio + coment + '</div>' +
      '<div class="dir">' + lado + '</div></div>';
  }

  function opcoes(it, g) {
    if (it.tipo === 'escolha' || it.tipo === 'multi') {
      return it.opcoes.map(o => {
        const certa = g.correta === o.id;
        return '<div class="op' + (certa ? ' certa' : '') + '"><span>' + esc(o.t) + '</span>' +
          (certa ? '<b class="resposta">Resposta</b>' : '') + '</div>';
      }).join('') + (g.correta === null
        ? '<div class="op"><span><i>Sem resposta certa: o objetivo era levantar o retrato da sala.</i></span></div>' : '');
    }
    if (it.tipo === 'ordem') {
      return g.correta.map((id, i) => '<div class="op certa"><span><b style="color:var(--verde-esc)">' + (i + 1) + '.</b> ' +
        esc(it.opcoes.find(o => o.id === id).t) + '</span></div>').join('');
    }
    if (it.tipo === 'campos') {
      return it.campos.map(c => {
        const certo = c.opcoes.find(o => o.id === g.correta[c.k]);
        return '<div class="op certa"><span><b style="color:var(--tinta)">' + esc(c.rotulo) + ':</b> ' + esc(certo.t) + '</span></div>';
      }).join('');
    }
    return '';
  }

  document.getElementById('paginas').innerHTML = R.map(pagina).join('');

  // Mesma regra da tela: slide curto ganha tipografia maior, desde que continue cabendo.
  document.querySelectorAll('.pg').forEach(pg => {
    const caixa = pg.querySelector('.s-corpo'), fit = pg.querySelector('.s-fit');
    if (!caixa || !fit) return;
    if (fit.offsetHeight > caixa.clientHeight * 0.74) return;
    caixa.classList.add('folgado');
    if (fit.offsetHeight > caixa.clientHeight) caixa.classList.remove('folgado');
  });

  // Marca para o script de impressão saber que já renderizou.
  document.body.dataset.pronto = String(R.length);
})();
