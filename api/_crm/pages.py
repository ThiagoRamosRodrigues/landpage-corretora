"""Conteúdo das páginas locais (zona sul, zona norte, avaliação). Fonte única para o HTML do servidor e para o React.

Só entram aqui afirmações que valem para qualquer visitante. Preço, alíquota e prazo mudam: ficam para a conversa.
"""
from __future__ import annotations

ZONA_SUL = ["Boa Viagem", "Setúbal", "Pina", "Brasília Teimosa", "Imbiribeira", "Ipsep", "Ibura", "Jordão", "Cohab"]
ZONA_NORTE = ["Casa Forte", "Parnamirim", "Jaqueira", "Graças", "Aflitos", "Espinheiro", "Tamarineira", "Rosarinho",
              "Encruzilhada", "Torreão", "Hipódromo", "Campo Grande", "Casa Amarela", "Poço da Panela", "Santana",
              "Monteiro", "Apipucos", "Arruda", "Água Fria"]

PAGES: dict[str, dict] = {
    "imoveis-zona-sul-recife": {
        "nav": "Zona sul do Recife",
        "teaser": "Boa Viagem, Pina, Setúbal, Imbiribeira e Ipsep.",
        "title": "Imóveis na zona sul do Recife: Boa Viagem e Pina",
        "description": "Procura apartamento em Boa Viagem, Pina, Setúbal ou Imbiribeira? Veja o que comparar antes de comprar ou alugar e fale com a corretora Maria Tereza.",
        "h1": "Imóveis na zona sul do Recife",
        "intro": "Apartamento perto do mar, studio para investir ou um imóvel maior para a família: na zona sul, a rua e a posição do prédio mudam muito o que você leva pelo mesmo valor. Eu ajudo você a comparar.",
        "sections": [
            {"h2": "Bairros da zona sul", "items": [
                ["Boa Viagem", "O bairro mais procurado da região, com orla, comércio e serviços a pé e muita variedade de prédios, dos antigos com planta ampla aos compactos novos."],
                ["Setúbal", "O trecho sul de Boa Viagem, mais residencial. Costuma agradar quem quer praia perto e rua mais calma."],
                ["Pina", "Entre Boa Viagem e o centro, com acesso rápido às duas áreas e prédios novos perto do RioMar."],
                ["Imbiribeira e Ipsep", "Mais afastados da orla e perto do aeroporto e da Av. Mascarenhas de Morais. São opção para quem prioriza espaço e deslocamento."],
            ]},
            {"h2": "O que conferir antes de visitar", "items": [
                ["Posição do apartamento", "Nascente ou poente, andar e ventilação. No calor do Recife, isso pesa no conforto e na conta de luz."],
                ["Terreno de marinha", "Parte dos imóveis perto da orla paga foro ou taxa de ocupação à União, e a venda pode ter laudêmio. A informação aparece na documentação do imóvel."],
                ["Condomínio e vaga", "Valor mensal, o que ele inclui, obras previstas e se a vaga é solta, presa ou rotativa."],
            ]},
        ],
        "faq": [
            ["É melhor comprar na beira-mar ou nas ruas de trás?", "Depende do uso. A beira-mar tem vista e procura por temporada, mas o condomínio e os encargos costumam ser maiores. Nas ruas de trás, o mesmo orçamento tende a comprar mais área."],
            ["Quais custos existem além do preço do imóvel?", "Em geral, ITBI, escritura e registro. Em terreno de marinha pode haver laudêmio. Com financiamento, some a avaliação do banco. Eu ajudo a levantar tudo antes da proposta."],
        ],
        "zone": ZONA_SUL,
    },
    "imoveis-zona-norte-recife": {
        "nav": "Zona norte do Recife",
        "teaser": "Casa Forte, Graças, Espinheiro, Aflitos e Casa Amarela.",
        "title": "Imóveis na zona norte do Recife: Casa Forte e Graças",
        "description": "Apartamentos em Casa Forte, Graças, Espinheiro, Aflitos, Jaqueira e Casa Amarela. Compare os bairros da zona norte do Recife com a corretora Maria Tereza.",
        "h1": "Imóveis na zona norte do Recife",
        "intro": "Ruas arborizadas, parques, escolas e comércio de bairro: a zona norte atrai quem quer resolver o dia a dia perto de casa. Me conte sua rotina e eu indico por onde começar.",
        "sections": [
            {"h2": "Bairros da zona norte", "items": [
                ["Casa Forte, Parnamirim e Poço da Panela", "Praças, casario antigo e clima residencial, com comércio e restaurantes por perto. Estão entre os endereços mais valorizados da região."],
                ["Jaqueira, Graças e Aflitos", "Perto do Parque da Jaqueira e do centro, com muitos prédios residenciais e escolas."],
                ["Espinheiro, Tamarineira e Rosarinho", "Ligação fácil com o resto da cidade e boa mistura de prédios novos e antigos."],
                ["Encruzilhada e Casa Amarela", "Comércio forte, mercado público e transporte. Costumam ter opções para orçamentos variados."],
            ]},
            {"h2": "O que conferir antes de visitar", "items": [
                ["Trânsito no seu horário", "O mesmo endereço pode ser ótimo ou cansativo conforme a hora em que você sai. Vale visitar no horário da sua rotina."],
                ["Rua em dia de chuva", "Alguns trechos do Recife alagam. Vale perguntar a moradores e ao condomínio antes de decidir."],
                ["Prédio antigo ou novo", "O antigo costuma ter cômodos maiores, e o novo, mais lazer e vagas. Confira elevador, fachada, instalações e obras já aprovadas."],
            ]},
        ],
        "faq": [
            ["Qual bairro da zona norte é melhor para família?", "Não há um só. Casa Forte, Graças, Aflitos e Jaqueira são muito procurados por causa de parques e escolas. O melhor é o que encurta o caminho entre casa, escola e trabalho."],
            ["Tem opção mais em conta perto da zona norte?", "Sim. Vale olhar bairros vizinhos e cidades ao lado, como Paulista e Olinda, onde há lançamentos de 2 quartos com lazer. Mostro as opções lado a lado."],
        ],
        "zone": ZONA_NORTE,
    },
    "avaliacao-de-imoveis-recife": {
        "nav": "Avaliação de imóveis",
        "teaser": "Descubra por quanto anunciar, alugar ou partilhar.",
        "title": "Avaliação de imóveis em Recife | Maria Tereza",
        "description": "Avaliação de imóveis em Recife para venda, aluguel, inventário ou partilha. Saiba o que define o valor e fale com a avaliadora imobiliária Maria Tereza.",
        "h1": "Avaliação de imóveis em Recife",
        "intro": "Preço alto demais afasta comprador. Preço baixo demais custa dinheiro. Sou corretora e avaliadora imobiliária e ajudo você a chegar a um valor que o mercado reconhece.",
        "sections": [
            {"h2": "Quando pedir uma avaliação", "items": [
                ["Vender ou alugar", "Para anunciar com um valor que gera visitas e sustenta a negociação."],
                ["Inventário, divórcio ou partilha", "Para que todos partam de uma mesma referência de valor."],
                ["Comprar com segurança", "Para saber se o preço pedido combina com imóveis parecidos na mesma área."],
            ]},
            {"h2": "O que entra na conta", "items": [
                ["Localização", "Bairro, rua, andar, posição do sol, barulho e serviços por perto."],
                ["O imóvel", "Área privativa, planta, conservação, vagas, elevador e lazer."],
                ["O mercado", "Imóveis comparáveis anunciados e vendidos na região."],
                ["A documentação", "Matrícula, débitos e pendências que podem mudar o valor ou travar a venda."],
            ]},
        ],
        "faq": [
            ["O que preciso separar para a avaliação?", "Endereço, área, número de quartos e vagas, valor do condomínio, IPTU e fotos atuais. A matrícula ajuda bastante, se você tiver."],
            ["A avaliação do banco é a mesma coisa?", "Não. No financiamento, o banco faz a própria avaliação para definir o crédito. A avaliação de mercado serve para você decidir preço e negociar."],
        ],
        "zone": [],
    },
}


def public_page(slug: str) -> dict | None:
    page = PAGES.get(slug)
    return {"slug": slug, **page} if page else None


def page_links() -> list[dict]:
    return [{"slug": s, "nav": p["nav"], "teaser": p["teaser"]} for s, p in PAGES.items()]
