  /* Versão: código humano e direto.
       Objetivo: cumprir requisitos mantendo estrutura simples e legível. */

    const produtos = [
      { codigo: 'P001', nome: 'Camiseta básica', preco: 49.90 },
      { codigo: 'P002', nome: 'Caneca personalizada', preco: 29.90 },
      { codigo: 'P003', nome: 'Caderno A5', preco: 19.50 },
      { codigo: 'P004', nome: 'Fone de ouvido', preco: 89.00 },
      { codigo: 'P005', nome: 'Suporte para celular', preco: 39.90 }
    ];

    let carrinho = JSON.parse(localStorage.getItem('carrinho_n1')) || [];
    var STORAGE_SESSION = 'sess_n1_user';

    const loginSection = document.getElementById('loginSection');
    const appSection = document.getElementById('appSection');
    const loginMsg = document.getElementById('loginMsg');
    const cartMsg = document.getElementById('cartMsg');

    const inUser = document.getElementById('inUser');
    const inPass = document.getElementById('inPass');
    const btnLogin = document.getElementById('btnLogin');
    const btnDemo = document.getElementById('btnDemo');
    const btnLogout = document.getElementById('btnLogout');

    const searchInput = document.getElementById('searchInput');
    const btnSearch = document.getElementById('btnSearch');
    const btnClear = document.getElementById('btnClear');
    const productsDiv = document.getElementById('products');

    const cartArea = document.getElementById('cartArea');
    const btnCheckout = document.getElementById('btnCheckout');
    const orderSummary = document.getElementById('orderSummary');
    const summaryContent = document.getElementById('summaryContent');
    const welcome = document.getElementById('welcome');

    function login(){
      const u = inUser.value.trim();
      const p = inPass.value;
      if(u === 'aluno' && p === '1234'){
        sessionStorage.setItem(STORAGE_SESSION, u);
        showLoginMessage('Login realizado.', true);
        openApp();
      } else {
        showLoginMessage('Usuário ou senha inválidos.', false);
      }
    }

    function logout(){
      sessionStorage.removeItem(STORAGE_SESSION);
      carrinho = [];
      localStorage.removeItem('carrinho_n1');
      hideApp();
      showLoginMessage('Você saiu.', true);
    }

    function openApp(){
      loginSection.style.display = 'none';
      appSection.style.display = 'block';
      const user = sessionStorage.getItem(STORAGE_SESSION) || 'Usuário';
      welcome.textContent = 'Olá, ' + user;
      renderProdutos(produtos);
      renderCarrinho();
    }
    function hideApp(){
      loginSection.style.display = 'block';
      appSection.style.display = 'none';
      orderSummary.style.display = 'none';
      summaryContent.innerHTML = '';
    }

    function showLoginMessage(text, ok){
      loginMsg.style.display = 'block';
      loginMsg.textContent = text;
      loginMsg.className = 'msg ' + (ok ? 'success' : 'error');
      setTimeout(()=> { loginMsg.style.display='none'; }, 2500);
    }

    function showCartMessage(text, ok){
      cartMsg.style.display = 'block';
      cartMsg.textContent = text;
      cartMsg.className = 'msg ' + (ok ? 'success' : 'error');
      setTimeout(()=> { cartMsg.style.display='none'; }, 2500);
    }

    function buscarProdutos(termo){
      const q = termo.trim().toLowerCase();
      if(!q) return produtos.slice();
      return produtos.filter(p => p.nome.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q));
    }

    function renderProdutos(lista){
      productsDiv.innerHTML = '';
      if(lista.length === 0){
        productsDiv.innerHTML = '<p class="muted">Nenhum produto encontrado.</p>';
        return;
      }
      lista.forEach(p => {
        const el = document.createElement('div');
        el.className = 'prod';
        el.innerHTML = `
          <div>
            <strong>${p.nome}</strong> <small>(${p.codigo})</small>
            <div class="muted">R$ ${p.preco.toFixed(2)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <input id="q-${p.codigo}" type="number" min="1" value="1" style="width:64px;padding:6px;border:1px solid #ddd;border-radius:6px">
            <button data-code="${p.codigo}">Adicionar</button>
          </div>
        `;
        productsDiv.appendChild(el);

        el.querySelector('button').addEventListener('click', () => {
          const qty = parseInt(document.getElementById('q-'+p.codigo).value, 10) || 1;
          adicionarAoCarrinho(p.codigo, qty);
        });
      });
    }

    function adicionarAoCarrinho(codigo, quantidade){
      const produto = produtos.find(x => x.codigo === codigo);
      if(!produto) { showCartMessage('Produto não encontrado.', false); return; }
      const existente = carrinho.find(i => i.codigo === codigo);
      if(existente){
        existente.quantidade += quantidade;
      } else {
        carrinho.push({ codigo: produto.codigo, nome: produto.nome, preco: produto.preco, quantidade: quantidade });
      }
      salvarCarrinho();
      showCartMessage(`${produto.nome} adicionado.`, true);
      renderCarrinho();
    }

    function removerDoCarrinho(codigo){
      const idx = carrinho.findIndex(i => i.codigo === codigo);
      if(idx === -1){ showCartMessage('Item não está no carrinho.', false); return; }
      if(carrinho[idx].quantidade > 1) carrinho[idx].quantidade -= 1;
      else carrinho.splice(idx, 1);
      salvarCarrinho();
      showCartMessage('Item removido/atualizado.', true);
      renderCarrinho();
    }

    function renderCarrinho(){
      if(carrinho.length === 0){
        cartArea.innerHTML = '<p class="muted">O carrinho está vazio.</p>';
        return;
      }
      let html = '<table><thead><tr><th>Produto</th><th>Qtd</th><th>Unit.</th><th>Total</th><th></th></tr></thead><tbody>';
      let totalGeral = 0;
      carrinho.forEach(item => {
        const totalItem = item.preco * item.quantidade;
        totalGeral += totalItem;
        html += `<tr>
          <td>${item.nome} <small>(${item.codigo})</small></td>
          <td>${item.quantidade}</td>
          <td>R$ ${item.preco.toFixed(2)}</td>
          <td>R$ ${totalItem.toFixed(2)}</td>
          <td><button data-rm="${item.codigo}">Remover 1</button></td>
        </tr>`;
      });
      html += `</tbody><tfoot><tr><td colspan="3" class="muted" style="text-align:right"><strong>Total:</strong></td><td colspan="2"><strong>R$ ${totalGeral.toFixed(2)}</strong></td></tr></tfoot></table>`;
      cartArea.innerHTML = html;

      cartArea.querySelectorAll('button[data-rm]').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-rm');
          removerDoCarrinho(code);
        });
      });
    }

    function finalizarCompra(){
      if(carrinho.length === 0){ showCartMessage('Carrinho vazio. Adicione itens.', false); return; }
      let html = '<ul>';
      let total = 0;
      carrinho.forEach(i => {
        const itemTotal = i.preco * i.quantidade;
        html += `<li>${i.nome} x${i.quantidade} - R$ ${itemTotal.toFixed(2)}</li>`;
        total += itemTotal;
      });
      html += `</ul><p><strong>Total da compra: R$ ${total.toFixed(2)}</strong></p>`;
      summaryContent.innerHTML = html;
      orderSummary.style.display = 'block';
      carrinho = [];
      salvarCarrinho();
      renderCarrinho();
      showCartMessage('Compra finalizada. Resumo exibido.', true);
    }

    function salvarCarrinho(){
      localStorage.setItem('carrinho_n1', JSON.stringify(carrinho));
    }

 
    btnLogin.addEventListener('click', login);
    btnDemo.addEventListener('click', () => { inUser.value = 'aluno'; inPass.value = '1234'; });
    btnLogout.addEventListener('click', logout);
    btnSearch.addEventListener('click', () => renderProdutos(buscarProdutos(searchInput.value)));
    btnClear.addEventListener('click', () => { searchInput.value = ''; renderProdutos(produtos); });
    btnCheckout.addEventListener('click', finalizarCompra);

    window.addEventListener('load', () => {
      if(sessionStorage.getItem(STORAGE_SESSION)) openApp();
      else {

        carrinho = JSON.parse(localStorage.getItem('carrinho_n1')) || [];
      }
    });