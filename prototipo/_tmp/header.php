<?php defined( 'ABSPATH' ) || exit; $vtr_sopra = is_front_page(); ?>
<?php if ( ! $vtr_sopra ) : ?><div class="vtr-avviso"><p>Prato Ulisse venduto a metri quadri · Spedizione il lunedì e il martedì · Le altre piante si ritirano in vivaio a Scicli</p></div><?php endif; ?>
<header class="vtr-testa<?php echo $vtr_sopra ? ' vtr-testa--sopra' : ''; ?>" data-vtr-testa>
	<div class="vtr-barra">
		<a class="vtr-marchio" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="Vivai Torre Rosada Garden, home"><?php echo vtr_logo( 'vtr-logo' ); // phpcs:ignore ?></a>
		<nav class="vtr-menu" id="vtr-menu" aria-label="Principale">
			<?php wp_nav_menu( array( 'theme_location' => 'menu-1', 'container' => false, 'depth' => 1, 'fallback_cb' => false ) ); ?>
		</nav>
		<div class="vtr-azioni">
			<a class="vtr-btn" href="/prodotto/prato-ulisse/">Acquista Ulisse</a>
			<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
			<a class="vtr-icona" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" aria-label="Il mio account"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></a>
			<a class="vtr-icona" href="<?php echo esc_url( wc_get_cart_url() ); ?>" aria-label="Carrello"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg><?php echo vtr_conta_carrello(); // phpcs:ignore ?></a>
			<?php endif; ?>
			<button class="vtr-menu-btn" type="button" aria-expanded="false" aria-controls="vtr-menu" aria-label="Apri il menu" data-vtr-menu-btn><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
		</div>
	</div>
</header>
