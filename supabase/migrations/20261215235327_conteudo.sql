-- Apenas informações fornecidas e sugestões editáveis.
begin;
insert into public.site_settings(brand,slogan,whatsapp,instagram,seo_title,seo_description) values ('Iury Quintino | Drone & Audiovisual','O extraordinário depende da perspectiva.','5528999050461','iuryquintino_drone','Iury Quintino | Fotografia Aérea, Drone e Audiovisual','Fotografia aérea e produção audiovisual com Iury Quintino. Conheça projetos, imagens cinematográficas e serviços de filmagem com drone. Solicite seu orçamento.');
insert into public.site_sections(code,title,description,published,position) values ('inicio','Fotografia aérea & audiovisual','Fotografia aérea e produção audiovisual para revelar lugares, valorizar projetos e transformar momentos em imagens inesquecíveis.',true,0);
insert into public.site_sections(code,title,description,published,position) values ('sobre','O mundo visto de uma nova perspectiva.','Sou Iury Quintino, profissional de fotografia aérea e produção audiovisual. Meu trabalho é revelar perspectivas que passam despercebidas no dia a dia, transformando paisagens, imóveis, eventos e projetos em experiências visuais marcantes.

Com tecnologia, criatividade e atenção aos detalhes, busco produzir imagens que valorizem cada projeto e transmitam sua verdadeira essência.',true,1);
insert into public.site_sections(code,title,published,position) values ('servicos','Imagens que valorizam o seu projeto.',true,2);
insert into public.site_sections(code,title,description,published,position) values ('portfolio','Cada imagem conta uma história.','Explore projetos e experiências capturados de uma perspectiva diferente.',true,3);
insert into public.site_sections(code,title,published,position) values ('galeria','Fotografias',true,4);
insert into public.site_sections(code,title,published,position) values ('equipamentos','Tecnologia a favor da criatividade.',true,5);
insert into public.site_sections(code,title,description,published,position) values ('diferenciais','Mais do que imagens. Uma nova forma de enxergar.','Perspectivas criativas
Atenção aos detalhes
Produção personalizada
Qualidade visual
Planejamento de cada captura
Responsabilidade e segurança nas operações',true,6);
insert into public.site_sections(code,title,published,position) values ('depoimentos','Depoimentos',true,7);
insert into public.site_sections(code,title,published,position) values ('instagram','Acompanhe novas perspectivas.',true,8);
insert into public.site_sections(code,title,description,published,position) values ('contato','Qual história vamos contar de uma nova perspectiva?','Conte-me sobre seu projeto e descubra como a fotografia aérea e o audiovisual podem transformar sua ideia em imagens marcantes.',true,9);
insert into public.categories(title,position,published) values ('Natureza',0,true);
insert into public.categories(title,position,published) values ('Turismo',1,true);
insert into public.categories(title,position,published) values ('Imóveis',2,true);
insert into public.categories(title,position,published) values ('Eventos',3,true);
insert into public.categories(title,position,published) values ('Empresas',4,true);
insert into public.categories(title,position,published) values ('Obras',5,true);
insert into public.categories(title,position,published) values ('Propriedades rurais',6,true);
insert into public.services(title,description,position,published,illustration) values ('Filmagens aéreas','Produção de vídeos aéreos com enquadramentos criativos e movimentos cinematográficos.',0,true,1);
insert into public.services(title,description,position,published,illustration) values ('Fotografia aérea','Fotografias que destacam paisagens, propriedades, estruturas e ambientes sob perspectivas diferenciadas.',1,true,2);
insert into public.services(title,description,position,published,illustration) values ('Imóveis e empreendimentos','Imagens aéreas para valorizar casas, terrenos, condomínios e empreendimentos imobiliários.',2,false,3);
insert into public.services(title,description,position,published,illustration) values ('Turismo e natureza','Produção visual para pousadas, hotéis, destinos turísticos e paisagens naturais.',3,false,4);
insert into public.services(title,description,position,published,illustration) values ('Eventos','Registros de eventos e celebrações, respeitando as condições de segurança e operação aplicáveis.',4,false,5);
insert into public.services(title,description,position,published,illustration) values ('Empresas e publicidade','Conteúdo para empresas, campanhas, redes sociais e vídeos institucionais.',5,false,6);
insert into public.services(title,description,position,published,illustration) values ('Construção civil','Registros visuais de obras e acompanhamento fotográfico da evolução de projetos.',6,false,7);
insert into public.services(title,description,position,published,illustration) values ('Propriedades rurais','Fotografias e filmagens de fazendas, sítios e áreas de produção.',7,false,8);
insert into public.equipment(title,description,features,illustration,published,position) values ('DJI Mini 5 Pro Fly More Combo Plus','A estabilização da câmera mantém os movimentos suaves. O sensor de uma polegada ajuda a preservar as nuances de luz e cor nas paisagens, e a captação vertical abre espaço para novos enquadramentos.','Sensor CMOS de 1 polegada
Vídeo em 4K
Captação vertical',9,true,0);
commit;
