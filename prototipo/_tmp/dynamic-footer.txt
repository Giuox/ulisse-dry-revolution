<?php defined( 'ABSPATH' ) || exit; ?>
<footer class="vtr-piede">
	<div class="vtr-piede-in">
		<div class="vtr-piede-colonne">
			<div>
				<?php echo vtr_logo( 'vtr-logo vtr-logo--piede' ); // phpcs:ignore ?>
				<p>Contrada Papazza, 97018 Scicli (RG)</p>
				<p>Lunedì–sabato 7:30–12:30, domenica chiuso</p>
				<p><a href="tel:+393487782498">+39 348 778 2498</a></p>
				<p><a href="mailto:vivaitorrerosadagarden@gmail.com">vivaitorrerosadagarden@gmail.com</a></p>
			</div>
			<div><h2>Negozio</h2><?php wp_nav_menu( array( 'theme_location' => 'menu-2', 'container' => false, 'depth' => 1, 'fallback_cb' => false ) ); ?></div>
			<div><h2>Prato Ulisse</h2><ul><li><a href="/prodotto/prato-ulisse/">Acquista a metri quadri</a></li><li><a href="/scegli-il-tuo-prato/">Scegli il tuo prato</a></li><li><a href="/messa-a-dimora/">Messa a dimora</a></li><li><a href="/domande-frequenti/">Domande frequenti</a></li></ul></div>
			<div><h2>Seguici</h2><ul><li><a href="https://www.instagram.com/vivai.torrerosadagarden/" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/profile.php?id=100011353352569" rel="noopener">Facebook</a></li><li><a href="https://www.tiktok.com/@vivaitorrerosadagarden" rel="noopener">TikTok</a></li><li><a href="<?php echo esc_url( VTR_WA ); ?>" rel="noopener">WhatsApp</a></li></ul></div>
		</div>
		<div class="vtr-piede-base"><span>© <?php echo esc_html( gmdate( 'Y' ) ); ?> Az. Agr. Torre Rosada · P.IVA 01694270883</span><nav class="vtr-piede-legale" aria-label="Informazioni legali"><a href="<?php echo esc_url( home_url( '/condizioni-di-vendita/' ) ); ?>">Condizioni di vendita</a><a href="<?php echo esc_url( home_url( '/recesso-e-resi/' ) ); ?>">Recesso e resi</a><a href="<?php echo esc_url( home_url( '/recedi-dal-contratto/' ) ); ?>">Recedere dal contratto qui</a><a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>">Privacy</a><a href="<?php echo esc_url( home_url( '/cookie-policy/' ) ); ?>">Cookie</a><button type="button" data-vtr-cookie>Preferenze cookie</button></nav></div>
	</div>
</footer>
