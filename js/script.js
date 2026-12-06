let indiceEdicao= null;
let meuGrafico = null; 

document.getElementById("formcadastro").addEventListener("submit", function(event) {

    event.preventDefault();

    var titulo = document.getElementById("titulo").value;
    var descricao = document.getElementById("descricao").value;
    var prioridade = document.getElementById("prioridade").value;
    var data = document.getElementById("data").value;
    var dataFormatada = data.split("-").reverse().join("/");
   
    var cartoes_cadastrados = JSON.parse(localStorage.getItem('cartoes_cadastrados')) || [];

    var cartao = {
    titulo: titulo,
    descricao: descricao,
    prioridade: prioridade,
    data: data,
    status: indiceEdicao === null
        ? 'a_realizar'
        : cartoes_cadastrados[indiceEdicao].status || 'a_realizar'
    };

    

    if (indiceEdicao === null) {

      
        cartoes_cadastrados.push(cartao);

    } else {

        
        cartoes_cadastrados[indiceEdicao] = cartao;

        indiceEdicao = null;

    }   

    localStorage.setItem('cartoes_cadastrados',JSON.stringify(cartoes_cadastrados));

    document.getElementById('formcadastro').reset();

    
    document.getElementById('botao_cadastrar').textContent = 'Cadastrar';

    exibir_cartoes();

});

function atualizar_contadores() {

    var contador_a_realizar = document.getElementById("tarefas_a_realizar").children.length; //conta o número de filhos do elemento tarefas_a_realizar
    var contador_em_andamento = document.getElementById("tarefas_em_andamento").children.length;
    var contador_concluidas = document.getElementById("tarefas_concluidas").children.length;

    document.getElementById("contador_a_realizar").textContent = contador_a_realizar;
    document.getElementById("contador_em_andamento").textContent = contador_em_andamento;
    document.getElementById("contador_concluido").textContent = contador_concluidas;

    meuGrafico.data.datasets[0].data = [contador_a_realizar, contador_em_andamento, contador_concluidas];
    meuGrafico.update();

}

function exibir_cartoes() {

    var cartoes_cadastrados =
        JSON.parse(localStorage.getItem('cartoes_cadastrados')) || [];

    
    var realizar = document.getElementById('tarefas_a_realizar');
    var andamento = document.getElementById('tarefas_em_andamento');
    var concluidas = document.getElementById('tarefas_concluidas');

    realizar.innerHTML = '';
    andamento.innerHTML = '';
    concluidas.innerHTML = '';

    for (let i = 0; i < cartoes_cadastrados.length; i++) {

        let div = document.createElement('div');

        div.classList.add('postit');

       
        div.dataset.indice = i;

        
        let h3 = document.createElement('h3');
        h3.classList = ["roboto-flex-subtitulos"]
        h3.textContent = cartoes_cadastrados[i].titulo;

        let p = document.createElement('p');
        p.textContent = cartoes_cadastrados[i].descricao;

        let prioridade = document.createElement('p');
        prioridade.textContent = 'Prioridade: ' + cartoes_cadastrados[i].prioridade;

        let prazo = document.createElement('p');

        let dataFormatada = cartoes_cadastrados[i].data
            .split("-")
            .reverse()
            .join("/");

        prazo.textContent = 'Prazo: ' + dataFormatada;

        
        let botao_editar = document.createElement('button');
        botao_editar.textContent = 'Editar';
        botao_editar.type = 'button';

        botao_editar.addEventListener('click', function() {
            editar_cartao(i);
        });

        
        let botao_excluir = document.createElement('button');
        botao_excluir.textContent = 'Excluir';
        botao_excluir.type = 'button';

        botao_excluir.addEventListener('click', function() {
            excluir_cartao(i);
        });

        // Monta o post-it
        div.appendChild(h3);
        div.appendChild(p);
        div.appendChild(prioridade);
        div.appendChild(prazo);
        div.appendChild(botao_editar);
        div.appendChild(botao_excluir);

        
        var status = cartoes_cadastrados[i].status || 'a_realizar';

        if (status === 'a_realizar') {
            realizar.appendChild(div);

        } else if (status === 'em_andamento') {
            andamento.appendChild(div);

        } else if (status === 'concluido') {
            concluidas.appendChild(div);
        }

    }
    atualizar_contadores()
}

function editar_cartao(indice) {

    var cartoes_cadastrados =
        JSON.parse(localStorage.getItem('cartoes_cadastrados')) || [];

    var cartao = cartoes_cadastrados[indice];

    document.getElementById('titulo').value = cartao.titulo;

    document.getElementById('descricao').value = cartao.descricao;

    document.getElementById('prioridade').value = cartao.prioridade;

    document.getElementById('data').value = cartao.data;

    
    indiceEdicao = indice;

    document.getElementById('botao_cadastrar').textContent = 'Salvar alterações';
}

function excluir_cartao(indice) {

    var cartoes_cadastrados =
        JSON.parse(localStorage.getItem('cartoes_cadastrados')) || [];

    if (confirm('Deseja realmente excluir esta atividade?')) {

        
        cartoes_cadastrados.splice(indice, 1);

       
        localStorage.setItem('cartoes_cadastrados',
            JSON.stringify(cartoes_cadastrados));

        
        exibir_cartoes();
    }
}
function salvarOrdemKanban() {

    var cartoes_cadastrados =
        JSON.parse(localStorage.getItem('cartoes_cadastrados')) || [];

    var nova_lista = [];

    var colunas = [
        {
            id: 'tarefas_a_realizar',
            status: 'a_realizar'
        },
        {
            id: 'tarefas_em_andamento',
            status: 'em_andamento'
        },
        {
            id: 'tarefas_concluidas',
            status: 'concluido'
        }
    ];

    
    colunas.forEach(function(coluna) {

        var elementos = document.getElementById(coluna.id).children;

       
        for (let i = 0; i < elementos.length; i++) {

            var indice = Number(elementos[i].dataset.indice);

            var cartao = cartoes_cadastrados[indice];

            cartao.status = coluna.status;

            nova_lista.push(cartao);

        }

    });

    
    localStorage.setItem('cartoes_cadastrados',
        JSON.stringify(nova_lista));

    
    exibir_cartoes();

}
function ativarSortable() {

    
    var colunas = document.querySelectorAll('.lista_tarefas');

    
    colunas.forEach(function(coluna) {

        new Sortable(coluna, {

            group: 'kanban',

            animation: 200,

            
            sort: true,

            
            filter: 'button',
            preventOnFilter: false,

            
            onEnd: function() {

                salvarOrdemKanban();

            }

        });

    });
}

function gerar_grafico(dados) {

    const data = {
        labels: ['A fazer', 'Em andamento', 'Concluído'],
        datasets: [{
            label: 'Distribuição das tarefas',
            data: dados,
            backgroundColor: [
                '#f1e2e5',
                '#f5edda',
                '#e0ede5'
            ],
            hoverOffset: 10
        }]
    };

    
    const ctx = document.getElementById('meuGrafico');

    meuGrafico = new Chart(ctx, {
        type: 'pie',
        data: data,
        options: {
            responsive: false
        }
    });

}

gerar_grafico([0,0,0]);
exibir_cartoes();
ativarSortable();
