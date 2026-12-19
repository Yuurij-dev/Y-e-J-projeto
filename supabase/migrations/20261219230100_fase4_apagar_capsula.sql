-- Os arquivos de uma cápsula selada não podem ser apagados pelo próprio criador:
-- a regra de leitura os esconde, e a Storage API só apaga o que a pessoa enxerga.
-- Por isso delete_time_capsule autoriza e desfaz a cápsula, devolve os caminhos, e o
-- servidor (com a chave secreta, que nunca vai ao navegador) apaga os arquivos.
drop function if exists public.capsule_media_to_delete(uuid);
