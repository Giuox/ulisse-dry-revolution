<?php
/**
 * Hello Vivaio: tema figlio di Hello Elementor per Vivai Torre Rosada Garden.
 * Font, colori, header, footer e stile delle pagine WooCommerce. Le pagine si fanno con Elementor.
 */
defined( 'ABSPATH' ) || exit;

const VTR_WA = 'https://wa.me/393487782498';
const VTR_LOGO_ID = 18; // logo ufficiale: ovale giallo con la torre e l'albero (pulito-3.png nella libreria media)

/** Logo ufficiale del vivaio. */
function vtr_logo( $classe ) {
	$img = wp_get_attachment_image( VTR_LOGO_ID, 'full', false, array( 'class' => $classe, 'alt' => 'Torre Rosada Garden', 'loading' => 'eager', 'decoding' => 'async' ) );
	return $img ? $img : '<span class="' . esc_attr( $classe ) . '">Vivai Torre Rosada</span>';
}

add_action( 'wp_enqueue_scripts', function () {
	$v = wp_get_theme()->get( 'Version' );
	wp_enqueue_style( 'hello-vivaio', get_stylesheet_directory_uri() . '/style.css', array(), $v );
	wp_enqueue_script( 'hello-vivaio', get_stylesheet_directory_uri() . '/vivaio.js', array(), $v, array( 'strategy' => 'defer', 'in_footer' => true ) );
}, 20 );

// Hello disegna già il titolo nelle pagine: lo togliamo dove la pagina è fatta con Elementor.
add_filter( 'hello_elementor_page_title', function ( $show ) {
	return is_singular() && 'builder' === get_post_meta( get_the_ID(), '_elementor_edit_mode', true ) ? false : $show;
} );

add_action( 'after_setup_theme', function () {
	register_nav_menus( array( 'menu-1' => 'Header', 'menu-2' => 'Footer' ) );
} );

/** Numero di pezzi nel carrello, aggiornato da WooCommerce dopo "aggiungi al carrello". */
function vtr_conta_carrello() {
	$n = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart->get_cart_contents_count() : 0;
	return '<span class="vtr-conta" data-vtr-conta>' . absint( $n ) . '</span>';
}
add_filter( 'woocommerce_add_to_cart_fragments', function ( $f ) {
	$f['[data-vtr-conta]'] = vtr_conta_carrello();
	return $f;
} );

// Negozio: tre prodotti per riga, niente barra laterale.
add_filter( 'loop_shop_columns', fn() => 3 );
add_filter( 'woocommerce_output_related_products_args', function ( $a ) { $a['posts_per_page'] = 3; $a['columns'] = 3; return $a; } );

// Nelle categorie ancora vuote: avviso che il reparto è in caricamento invece del solo "nessun prodotto".
add_action( 'woocommerce_no_products_found', function () {
	if ( ! is_product_category() ) return;
	echo '<div class="vtr-prenota-box"><h2>Stiamo caricando questo reparto</h2><p>Le piante di questo reparto arrivano presto nel negozio online. Se ti serve qualcosa adesso, chiedi su WhatsApp.</p><a class="vtr-btn" href="' . esc_url( VTR_WA ) . '" rel="noopener">Chiedi su WhatsApp</a></div>';
}, 20 );

// Miniature del negozio verticali e nitide (3:4, 600 px), anche per le categorie.
add_filter( 'woocommerce_get_image_size_thumbnail', fn() => array( 'width' => 600, 'height' => 800, 'crop' => 1 ) );
add_filter( 'subcategory_archive_thumbnail_size', fn() => 'woocommerce_thumbnail' );

// Prezzo dei prodotti a metri quadri: "Da 22,00 €" invece dell'intervallo.
add_filter( 'woocommerce_variable_price_html', function ( $html, $product ) {
	$min = $product->get_variation_price( 'min', true );
	return $min ? 'Da ' . wc_price( $min ) : $html;
}, 10, 2 );

// Scheda prodotto: niente schede a linguette, la descrizione si legge tutta sotto, a blocchi.
add_action( 'init', function () {
	remove_action( 'woocommerce_after_single_product_summary', 'woocommerce_output_product_data_tabs', 10 );
} );
add_action( 'woocommerce_after_single_product_summary', function () {
	global $product;
	if ( ! $product || ! $product->get_description() ) return;
	echo '<div class="vtr-desc">' . wp_kses_post( $product->get_description() ) . '</div>';
}, 10 );

// Sotto "Aggiungi al carrello" del prato Ulisse: le cose da sapere prima di comprare.
add_action( 'woocommerce_single_product_summary', function () {
	global $product;
	if ( ! $product || 'prato-ulisse' !== $product->get_slug() ) return;
	echo '<ul class="vtr-info-acquisto"><li>1 seminiera = 84 piantine radicate, circa 4 m²</li><li>Spedizione il lunedì e il martedì, o ritiro in vivaio</li><li>Solo in pieno sole</li></ul>';
}, 35 );

/**
 * [vtr_compra] Box d'acquisto del prato Ulisse per la home: foto, metri quadri a bottoni,
 * calcolo dai metri del giardino, prezzo e "Aggiungi al carrello" senza lasciare la pagina.
 */
add_shortcode( 'vtr_compra', function ( $att = array() ) {
	$tag = ( isset( $att['titolo'] ) && 'h2' === $att['titolo'] ) ? 'h2' : 'h1';
	if ( ! function_exists( 'wc_get_product' ) ) return '';
	$p = wc_get_product( 1079 );
	if ( ! $p || ! $p->is_type( 'variable' ) ) return '';
	$var = array();
	foreach ( $p->get_children() as $id ) {
		$v = wc_get_product( $id );
		if ( ! $v || ! $v->is_purchasable() ) continue;
		$attr = $v->get_attributes();
		$nome = reset( $attr );
		$var[] = array( 'id' => $id, 'mq' => (int) $nome, 'nome' => $nome, 'prezzo' => (float) wc_get_price_to_display( $v ), 'desc' => wp_strip_all_tags( $v->get_description() ) );
	}
	usort( $var, fn( $a, $b ) => $a['mq'] <=> $b['mq'] );
	if ( ! $var ) return '';
	$def = $var[0];
	foreach ( $var as $x ) { if ( 10 === $x['mq'] ) $def = $x; }
	$foto = array_slice( array_filter( array_merge( array( $p->get_image_id() ), $p->get_gallery_image_ids() ) ), 0, 5 );
	ob_start(); ?>
<div class="vtr-compra" data-vtr-compra data-ajax="<?php echo esc_url( WC_AJAX::get_endpoint( 'add_to_cart' ) ); ?>" data-varianti="<?php echo esc_attr( wp_json_encode( $var ) ); ?>">
	<div class="vtr-compra-foto">
		<div class="vtr-compra-grande"><?php foreach ( $foto as $k => $fid ) echo wp_get_attachment_image( $fid, 'large', false, array( 'class' => $k ? '' : 'is-attiva', 'loading' => $k ? 'lazy' : 'eager', 'data-vtr-foto' => $k ) ); ?></div>
		<?php if ( count( $foto ) > 1 ) : ?><div class="vtr-compra-mini" role="group" aria-label="Foto del prodotto"><?php foreach ( $foto as $k => $fid ) : ?><button type="button" aria-label="Foto <?php echo $k + 1; ?>" aria-pressed="<?php echo $k ? 'false' : 'true'; ?>" data-vtr-mini="<?php echo $k; ?>"><?php echo wp_get_attachment_image( $fid, 'thumbnail' ); ?></button><?php endforeach; ?></div><?php endif; ?>
	</div>
	<form class="vtr-compra-dati" method="get" action="<?php echo esc_url( wc_get_cart_url() ); ?>">
		<<?php echo $tag; ?> class="vtr-compra-titolo"><?php echo esc_html( $p->get_name() ); ?></<?php echo $tag; ?>>
		<p class="vtr-compra-sotto">Graminacea a basso consumo d'acqua, in seminiere da 84 piantine radicate.</p>
		<p class="vtr-compra-prezzo"><span data-vtr-prezzo><?php echo wp_kses_post( wc_price( $def['prezzo'] ) ); ?></span> <small data-vtr-dettaglio><?php echo esc_html( $def['desc'] ); ?></small></p>
		<fieldset class="vtr-compra-mq"><legend>Metri quadri</legend>
			<div class="vtr-scelte"><?php foreach ( $var as $x ) : ?><button type="button" class="vtr-scelta" data-vtr-var="<?php echo absint( $x['id'] ); ?>" aria-pressed="<?php echo $x['id'] === $def['id'] ? 'true' : 'false'; ?>"><?php echo esc_html( $x['nome'] ); ?></button><?php endforeach; ?></div>
		</fieldset>
		<details class="vtr-calcola"><summary>Non sai i metri quadri? Calcolali</summary>
			<div class="vtr-calcola-riga"><label>Lunghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal" data-vtr-lung></label><span aria-hidden="true">×</span><label>Larghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal" data-vtr-larg></label></div>
			<p class="vtr-calcola-esito" data-vtr-esito aria-live="polite"></p>
		</details>
		<input type="hidden" name="add-to-cart" value="<?php echo absint( $def['id'] ); ?>" data-vtr-scelto>
		<div class="vtr-compra-azioni"><button type="submit" class="vtr-btn vtr-btn-grande" data-vtr-aggiungi>Aggiungi al carrello</button><a class="vtr-compra-carrello" href="<?php echo esc_url( wc_get_cart_url() ); ?>" data-vtr-vai hidden>Aggiunto · Vai al carrello</a></div>
		<ul class="vtr-compra-info"><li>Spedizione il lunedì e il martedì, o ritiro in vivaio</li><li>1 seminiera copre circa 4 m²</li><li>Solo in pieno sole</li></ul>
		<a class="vtr-compra-scheda" href="<?php echo esc_url( get_permalink( $p->get_id() ) ); ?>">Scheda completa del prodotto</a>
	</form>
</div>
<?php
	return ob_get_clean();
} );

/**
 * [vtr_guida] Guida alla scelta del prato: poche domande sul giardino, poi il prato consigliato
 * con la misura già scelta. Dati dei prodotti presi da WooCommerce (nome, foto, varianti a m², prezzi).
 */
function vtr_dati_prato( $slug ) {
	$post = get_page_by_path( $slug, OBJECT, 'product' );
	$p = $post ? wc_get_product( $post->ID ) : null;
	if ( ! $p || ! $p->is_type( 'variable' ) || 'publish' !== $p->get_status() ) return null;
	$var = array();
	foreach ( $p->get_children() as $vid ) {
		$v = wc_get_product( $vid );
		if ( ! $v || '' === $v->get_price() ) continue;
		$a = $v->get_attributes();
		$nome = reset( $a );
		$var[] = array( 'mq' => (float) $nome, 'nome' => $nome, 'prezzo' => (float) wc_get_price_to_display( $v ), 'desc' => wp_strip_all_tags( $v->get_description() ) );
	}
	usort( $var, fn( $x, $y ) => $x['mq'] <=> $y['mq'] );
	$attr = array_keys( $p->get_variation_attributes() );
	return array( 'nome' => $p->get_name(), 'url' => get_permalink( $p->get_id() ), 'foto' => wp_get_attachment_image_url( $p->get_image_id(), 'medium_large' ), 'attr' => $attr ? 'attribute_' . sanitize_title( $attr[0] ) : '', 'var' => $var );
}
add_shortcode( 'vtr_guida', function () {
	if ( ! function_exists( 'wc_get_product' ) ) return '';
	$prati = array_filter( array( 'ulisse' => vtr_dati_prato( 'prato-ulisse' ), 'verbena' => vtr_dati_prato( 'verbena-hybrida' ) ) );
	$dom = array(
		'sole'  => array( 'Quante ore di sole diretto prende il giardino?', array( 'pieno' => 'Più di 6 ore', 'mezza' => 'Tra 3 e 6 ore', 'ombra' => 'Meno di 3 ore' ) ),
		'gusto' => array( 'Che prato ti piace?', array( 'verde' => 'Verde e rasato', 'fiori' => 'Un tappeto fiorito', 'tutti' => 'Mi vanno bene entrambi' ) ),
		'uso'   => array( 'Quanto lo calpestate?', array( 'tanto' => 'Tanto: bambini, cani, giochi', 'poco' => 'Ci si cammina ogni tanto' ) ),
		'suolo' => array( 'Il terreno è calcareo, salino o vicino al mare?', array( 'si' => 'Sì', 'no' => 'No', 'boh' => 'Non lo so' ) ),
		'acqua' => array( "Hai un impianto d'irrigazione?", array( 'si' => 'Sì', 'no' => 'No, annaffio a mano' ) ),
	);
	ob_start(); ?>
<form class="vtr-guida" data-vtr-guida data-prati="<?php echo esc_attr( wp_json_encode( $prati ) ); ?>" onsubmit="return false">
	<?php $n = 0; foreach ( $dom as $k => $d ) : $n++; ?>
	<fieldset class="vtr-domanda" data-chiave="<?php echo esc_attr( $k ); ?>">
		<legend><span class="vtr-domanda-num"><?php echo $n; ?></span><?php echo esc_html( $d[0] ); ?></legend>
		<div class="vtr-risposte"><?php foreach ( $d[1] as $v => $t ) : ?><label><input type="radio" name="<?php echo esc_attr( $k ); ?>" value="<?php echo esc_attr( $v ); ?>"><span><?php echo esc_html( $t ); ?></span></label><?php endforeach; ?></div>
	</fieldset>
	<?php endforeach; ?>
	<fieldset class="vtr-domanda" data-chiave="mq">
		<legend><span class="vtr-domanda-num"><?php echo $n + 1; ?></span>Quanto è grande?</legend>
		<div class="vtr-calcola-riga"><label>Lunghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal" data-vtr-g-lung></label><span aria-hidden="true">×</span><label>Larghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal" data-vtr-g-larg></label></div>
	</fieldset>
	<div class="vtr-esito" data-vtr-esito-guida aria-live="polite"><p class="vtr-esito-vuoto">Rispondi alle domande: qui compare il prato adatto al tuo giardino.</p></div>
</form>
<?php
	return ob_get_clean();
} );

/**
 * [vtr_crescita] La piantina di Ulisse che diventa prato: 168 fotogrammi guidati dallo scorrimento,
 * poi la foto di un giardino vero. I fotogrammi sono nella libreria media (crescita-*.webp).
 */
add_shortcode( 'vtr_crescita', function () {
	$base   = content_url( '/uploads/2026/12/crescita-' );
	$foto   = content_url( '/uploads/2026/12/vtr-giardino-vialetto.webp' );
	$passi  = array(
		array( 'Una piantina con le sue radici', 'Ogni alveolo della seminiera contiene una piantina di Ulisse già radicata, pronta da trapiantare.' ),
		array( 'Le radici fanno presa', 'Trapiantata a 20 per metro quadro, mette radici fitte e profonde: per questo poi chiede poca acqua.' ),
		array( 'I ciuffi si allargano', 'Cresce piano e si allarga di lato, fino a toccare le piantine vicine.' ),
		array( 'Il prato si chiude', 'Le piantine arrivano a toccarsi e coprono tutto il terreno. Nella foto, il giardino di un cliente.' ),
	);
	ob_start();
	?>
<section class="vtr-crescita" data-vtr-crescita data-base="<?php echo esc_url( $base ); ?>" aria-label="Come cresce il prato Ulisse">
	<div class="vtr-crescita-palco">
		<div class="vtr-crescita-pianta" data-vtr-pianta><canvas aria-hidden="true"></canvas></div>
		<div class="vtr-crescita-giardino" data-vtr-giardino><img src="<?php echo esc_url( $foto ); ?>" alt="Giardino di un cliente con il prato Ulisse" loading="lazy" decoding="async"></div>
		<ol class="vtr-crescita-passi">
			<?php foreach ( $passi as $i => $p ) : ?>
			<li data-vtr-passo<?php echo 3 === $i ? ' class="is-finale"' : ''; ?>><h3><?php echo esc_html( $p[0] ); ?></h3><p><?php echo esc_html( $p[1] ); ?></p></li>
			<?php endforeach; ?>
		</ol>
		<div class="vtr-crescita-barra" aria-hidden="true"><span data-vtr-barra></span></div>
	</div>
</section>
<?php
	return ob_get_clean();
} );

/**
 * Dati strutturati (schema.org) per Google e per gli assistenti: il vivaio come GardenStore in home
 * e in Contatti; le domande e risposte (FAQPage) nelle pagine che hanno un accordion di Elementor.
 * Solo dati visibili sul sito o sulla scheda Google del vivaio.
 */
add_action( 'wp_head', function () {
	$stampa = function ( $dati ) {
		echo '<script type="application/ld+json">' . wp_json_encode( $dati, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
	};
	if ( is_front_page() || is_page( 'contatti' ) ) {
		$home = home_url( '/' );
		$stampa( array(
			'@context'    => 'https://schema.org',
			'@type'       => 'GardenStore',
			'@id'         => $home . '#vivaio',
			'name'        => 'Vivai Torre Rosada Garden',
			'legalName'   => 'Az. Agr. Torre Rosada',
			'vatID'       => 'IT01694270883',
			'url'         => $home,
			'logo'        => content_url( '/uploads/2024/02/pulito-3.png' ),
			'image'       => content_url( '/uploads/2026/12/vtr-piscina-ulivi-1600.webp' ),
			'description' => 'Vivaio a Scicli (RG): piante fiorite, siepi, alberi da frutto, aromatiche, terricci e prato Ulisse Dry Revolution, con spedizione in Italia o ritiro in vivaio.',
			'telephone'   => '+39 348 778 2498',
			'email'       => 'vivaitorrerosadagarden@gmail.com',
			'address'     => array(
				'@type'           => 'PostalAddress',
				'streetAddress'   => 'Contrada Papazza snc',
				'postalCode'      => '97018',
				'addressLocality' => 'Scicli',
				'addressRegion'   => 'RG',
				'addressCountry'  => 'IT',
			),
			'hasMap'      => 'https://www.google.com/maps/search/?api=1&query=Vivai+Torre+Rosada+Garden+Contrada+Papazza+Scicli',
			'openingHoursSpecification' => array( array(
				'@type'     => 'OpeningHoursSpecification',
				'dayOfWeek' => array( 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' ),
				'opens'     => '07:30',
				'closes'    => '12:30',
			) ),
			'sameAs'      => array( 'https://www.instagram.com/vivai.torrerosadagarden/', 'https://www.facebook.com/profile.php?id=100011353352569', 'https://www.tiktok.com/@vivaitorrerosadagarden' ),
		) );
	}
	if ( is_singular() && ! is_singular( 'product' ) ) {
		$raw = get_post_meta( get_queried_object_id(), '_elementor_data', true );
		if ( ! $raw ) {
			return;
		}
		$albero  = is_array( $raw ) ? $raw : json_decode( $raw, true );
		$domande = array();
		$testo   = function ( $s ) {
			return trim( preg_replace( '/\s+/', ' ', html_entity_decode( wp_strip_all_tags( (string) $s ), ENT_QUOTES, 'UTF-8' ) ) );
		};
		$cerca = function ( $els ) use ( &$cerca, &$domande, $testo ) {
			foreach ( (array) $els as $el ) {
				if ( isset( $el['widgetType'] ) && 'accordion' === $el['widgetType'] && ! empty( $el['settings']['tabs'] ) ) {
					foreach ( $el['settings']['tabs'] as $t ) {
						$q = $testo( $t['tab_title'] ?? '' );
						$a = $testo( $t['tab_content'] ?? '' );
						if ( $q && $a ) {
							$domande[] = array( '@type' => 'Question', 'name' => $q, 'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $a ) );
						}
					}
				}
				if ( ! empty( $el['elements'] ) ) {
					$cerca( $el['elements'] );
				}
			}
		};
		$cerca( $albero );
		if ( $domande ) {
			$stampa( array( '@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $domande ) );
		}
	}
}, 20 );

/* ---------- Velocità: PaccoFacile apre una sessione PHP su ogni pagina (3.8.4) ----------
 * La sessione manda "no-store" e il cookie PHPSESSID: la cache di WordPress.com non entra mai
 * e ogni pagina si rigenera da zero (circa un secondo). Al plugin serve solo per il calcolo
 * della spedizione: la lasciamo in carrello, cassa, account, chiamate ajax/REST e a chi ha già
 * qualcosa nel carrello. */
add_action( 'init', function () {
	if ( is_admin() || wp_doing_ajax() || wp_doing_cron() || ! function_exists( 'wc_get_page_id' ) ) {
		return;
	}
	if ( ! empty( $_COOKIE['woocommerce_items_in_cart'] ) || ! empty( $_GET['wc-ajax'] ) ) {
		return;
	}
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : '';
	if ( false !== strpos( $uri, '/wp-json/' ) ) {
		return;
	}
	foreach ( array( 'cart', 'checkout', 'myaccount' ) as $pagina ) {
		$id = wc_get_page_id( $pagina );
		if ( $id > 0 && 0 === strpos( trailingslashit( $uri ), '/' . trailingslashit( get_page_uri( $id ) ) ) ) {
			return;
		}
	}
	global $wp_filter;
	if ( empty( $wp_filter['init'] ) ) {
		return;
	}
	foreach ( $wp_filter['init']->callbacks as $priorita => $funzioni ) {
		foreach ( $funzioni as $funzione ) {
			$cb = $funzione['function'];
			if ( is_array( $cb ) && is_object( $cb[0] ) && 'pfwc_register_session' === $cb[1] ) {
				remove_action( 'init', $cb, $priorita );
			}
		}
	}
}, 0 );

/* ---------- Negozio senza percorso (Home / Categoria / Prodotto) ---------- */
add_action( 'init', function () {
	remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
} );

/* ---------- Il mio account ---------- */
add_filter( 'woocommerce_account_menu_items', function ( $voci ) {
	unset( $voci['downloads'] );
	return $voci;
} );
add_action( 'woocommerce_login_form_start', function () {
	echo '<p class="vtr-acc-nota">Se hai già un account, entra con la tua email.</p>';
} );
add_action( 'woocommerce_register_form_start', function () {
	echo '<p class="vtr-acc-nota">Con un account ritrovi i tuoi ordini e non riscrivi l\'indirizzo a ogni acquisto.</p>';
} );

/* ---------- Il mio account: riepilogo al posto del testo standard (3.8.7) ---------- */
add_filter( 'woocommerce_account_menu_items', function ( $voci ) {
	$ordine = array( 'dashboard', 'orders', 'edit-address', 'edit-account', 'payment-methods', 'customer-logout' );
	$nuove  = array();
	foreach ( $ordine as $chiave ) {
		if ( isset( $voci[ $chiave ] ) ) {
			$nuove[ $chiave ] = $voci[ $chiave ];
		}
	}
	$nuove['dashboard'] = 'Riepilogo';
	return $nuove + $voci;
}, 20 );

add_action( 'init', function () {
	remove_action( 'woocommerce_account_content', 'woocommerce_account_content' );
	add_action( 'woocommerce_account_content', 'vtr_account_contenuto' );
} );

function vtr_account_contenuto() {
	if ( '' !== WC()->query->get_current_endpoint() ) {
		woocommerce_account_content();
		return;
	}
	$utente = wp_get_current_user();
	$nome   = $utente->first_name ? $utente->first_name : $utente->display_name;
	$numero = wc_get_customer_order_count( $utente->ID );
	$ultimi = wc_get_orders( array( 'customer' => $utente->ID, 'limit' => 1, 'orderby' => 'date', 'order' => 'DESC' ) );
	$ultimo = $ultimi ? $ultimi[0] : null;
	$indir  = wc_get_account_formatted_address( 'shipping' );
	?>
	<div class="vtr-acc-home">
		<h2 class="vtr-acc-ciao">Ciao, <?php echo esc_html( $nome ); ?></h2>
		<div class="vtr-acc-griglia">
			<section class="vtr-acc-carta vtr-acc-ordini">
				<h3>Ordini</h3>
				<?php if ( $ultimo ) : ?>
					<p>Ultimo ordine n. <?php echo esc_html( $ultimo->get_order_number() ); ?> del <?php echo esc_html( wc_format_datetime( $ultimo->get_date_created() ) ); ?></p>
					<p class="vtr-acc-stato"><span><?php echo esc_html( wc_get_order_status_name( $ultimo->get_status() ) ); ?></span> <?php echo wp_kses_post( $ultimo->get_formatted_order_total() ); ?></p>
					<p class="vtr-acc-azioni">
						<a class="button" href="<?php echo esc_url( $ultimo->get_view_order_url() ); ?>">Vedi l'ordine</a>
						<a href="<?php echo esc_url( wc_get_account_endpoint_url( 'orders' ) ); ?>">Tutti gli ordini (<?php echo (int) $numero; ?>)</a>
					</p>
				<?php else : ?>
					<p>Non hai ancora fatto ordini. Quando ordini, qui vedi a che punto è la spedizione.</p>
					<p class="vtr-acc-azioni"><a class="button" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>">Vai al negozio</a></p>
				<?php endif; ?>
			</section>
			<section class="vtr-acc-carta">
				<h3>Indirizzo di spedizione</h3>
				<?php if ( $indir ) : ?>
					<address><?php echo wp_kses_post( $indir ); ?></address>
					<p class="vtr-acc-azioni"><a href="<?php echo esc_url( wc_get_endpoint_url( 'edit-address', 'shipping', wc_get_page_permalink( 'myaccount' ) ) ); ?>">Modifica</a></p>
				<?php else : ?>
					<p>Nessun indirizzo salvato: lo chiediamo al primo ordine, oppure puoi inserirlo ora.</p>
					<p class="vtr-acc-azioni"><a href="<?php echo esc_url( wc_get_endpoint_url( 'edit-address', 'shipping', wc_get_page_permalink( 'myaccount' ) ) ); ?>">Aggiungi indirizzo</a></p>
				<?php endif; ?>
			</section>
			<section class="vtr-acc-carta">
				<h3>Account</h3>
				<p><?php echo esc_html( $utente->user_email ); ?></p>
				<p class="vtr-acc-azioni"><a href="<?php echo esc_url( wc_get_account_endpoint_url( 'edit-account' ) ); ?>">Cambia nome, email o password</a></p>
			</section>
			<section class="vtr-acc-carta vtr-acc-aiuto">
				<h3>Domande su un ordine</h3>
				<p>Telefono e WhatsApp <a href="tel:+393487782498">+39 348 778 2498</a>, dal lunedì al sabato 7:30–12:30.</p>
				<p class="vtr-acc-azioni"><a href="<?php echo esc_url( home_url( '/domande-frequenti/' ) ); ?>">Domande frequenti</a></p>
			</section>
		</div>
	</div>
	<?php
}

/* =====================================================================
 * EMAIL AI CLIENTI (3.9.0)
 * Testi approvati nel documento "Email ai clienti – Vivai Torre Rosada Garden".
 * Le email standard di WooCommerce restano (stesse impostazioni, stessi invii):
 * cambia solo il contenuto. In più: "Pronto per il ritiro", i tre momenti del
 * tracking PaccoFacile, i consigli dopo 7 giorni e la richiesta di recensione.
 * ===================================================================== */

define( 'VTR_ULISSE', 1079 );
define( 'VTR_VERBENA', 1118 );
define( 'VTR_TEL', '+39 348 778 2498' );

/* ---------- Pezzi comuni ---------- */
function vtr_mail_p( $html ) {
	return '<p style="margin:0 0 16px;">' . $html . '</p>';
}
function vtr_mail_link( $url, $testo ) {
	return '<a href="' . esc_url( $url ) . '" style="color:#2f6b25;font-weight:600;text-decoration:underline;">' . esc_html( $testo ) . '</a>';
}
function vtr_mail_bottone( $url, $testo ) {
	return '<p style="margin:24px 0;"><a href="' . esc_url( $url ) . '" style="display:inline-block;background:#2f6b25;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;">' . esc_html( $testo ) . '</a></p>';
}
function vtr_mail_elenco( $voci, $numerato = false ) {
	$tag = $numerato ? 'ol' : 'ul';
	$out = '<' . $tag . ' style="margin:0 0 16px;padding-left:22px;">';
	foreach ( $voci as $voce ) {
		$out .= '<li style="margin:0 0 8px;">' . $voce . '</li>';
	}
	return $out . '</' . $tag . '>';
}
function vtr_mail_ciao( $order ) {
	$nome = $order ? trim( $order->get_billing_first_name() ) : '';
	return vtr_mail_p( $nome ? 'Ciao ' . esc_html( $nome ) . ',' : 'Ciao,' );
}
function vtr_mail_url( $chi ) {
	switch ( $chi ) {
		case 'dimora':
			return home_url( '/messa-a-dimora/' );
		case 'maps':
			return 'https://www.google.com/maps/search/?api=1&query=Vivai+Torre+Rosada+Garden+Scicli';
		case 'negozio':
			return function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/negozio/' );
		case 'google':
			$link = get_option( 'vtr_google_recensioni', '' );
			return $link ? $link : 'https://www.google.com/maps/search/?api=1&query=Vivai+Torre+Rosada+Garden+Scicli';
	}
	return home_url( '/' );
}
function vtr_mail_ritiro( $order ) {
	foreach ( $order->get_shipping_methods() as $metodo ) {
		if ( in_array( $metodo->get_method_id(), array( 'local_pickup', 'pickup_location' ), true ) ) {
			return true;
		}
	}
	return false;
}
/* Cosa c'è nell'ordine: prati (Ulisse, Verbena) e altre piante. */
function vtr_mail_contenuto( $order ) {
	$c = array( 'ulisse' => false, 'verbena' => false, 'altre' => false, 'prodotti' => array() );
	foreach ( $order->get_items() as $item ) {
		$id = (int) $item->get_product_id();
		if ( VTR_ULISSE === $id ) {
			$c['ulisse'] = true;
		} elseif ( VTR_VERBENA === $id ) {
			$c['verbena'] = true;
		} else {
			$c['altre'] = true;
		}
		if ( $id && ! isset( $c['prodotti'][ $id ] ) ) {
			$c['prodotti'][ $id ] = $item->get_name();
		}
	}
	$c['prato'] = $c['ulisse'] || $c['verbena'];
	return $c;
}
function vtr_mail_url_ordine( $order ) {
	return $order->get_customer_id() ? $order->get_view_order_url() : $order->get_checkout_order_received_url();
}
function vtr_mail_chiusura() {
	return vtr_mail_p( 'Per qualsiasi domanda rispondi a questa email o chiamaci al ' . VTR_TEL . '.' );
}

/* Disiscrizione dalle email dopo l'acquisto (consigli e recensione). */
function vtr_mail_firma( $order ) {
	return substr( hash_hmac( 'sha256', $order->get_id() . '|' . strtolower( $order->get_billing_email() ), wp_salt( 'auth' ) ), 0, 24 );
}
function vtr_mail_url_stop( $order ) {
	return add_query_arg( array( 'vtr_stop' => $order->get_id(), 'k' => vtr_mail_firma( $order ) ), home_url( '/' ) );
}
function vtr_mail_disiscritto( $email ) {
	$lista = (array) get_option( 'vtr_mail_stop', array() );
	return in_array( strtolower( trim( $email ) ), $lista, true );
}
function vtr_mail_piede_stop( $order ) {
	return '<p style="margin:28px 0 0;font-size:13px;color:#5a6352;">Non vuoi ricevere i consigli dopo l\'acquisto? ' . vtr_mail_link( vtr_mail_url_stop( $order ), 'Non inviarmeli più' ) . '</p>';
}
add_action( 'template_redirect', function () {
	if ( empty( $_GET['vtr_stop'] ) || empty( $_GET['k'] ) ) {
		return;
	}
	$order = wc_get_order( absint( $_GET['vtr_stop'] ) );
	$firma = sanitize_text_field( wp_unslash( $_GET['k'] ) );
	nocache_headers();
	if ( ! $order || ! hash_equals( vtr_mail_firma( $order ), $firma ) ) {
		wp_die( esc_html__( 'Il link non è valido o è scaduto.', 'hello-vivaio' ), 'Vivai Torre Rosada Garden', array( 'response' => 400 ) );
	}
	$lista   = (array) get_option( 'vtr_mail_stop', array() );
	$lista[] = strtolower( trim( $order->get_billing_email() ) );
	update_option( 'vtr_mail_stop', array_values( array_unique( $lista ) ), false );
	wp_die(
		'<h1>Fatto</h1><p>Non ti manderemo più consigli né richieste di recensione dopo gli acquisti. Le email sugli ordini (conferma, spedizione) continuano ad arrivare.</p><p><a href="' . esc_url( home_url( '/' ) ) . '">Torna al sito</a></p>',
		'Vivai Torre Rosada Garden',
		array( 'response' => 200 )
	);
} );

/* Costruisce l'email con intestazione, testo, riepilogo dell'ordine e piè di pagina del negozio. */
function vtr_mail_html( $email, $titolo, $corpo, $order = null, $dettagli = true, $dopo = '' ) {
	ob_start();
	do_action( 'woocommerce_email_header', $titolo, $email );
	echo $corpo; // phpcs:ignore -- testo composto con parti già sanificate.
	if ( $order && $dettagli ) {
		do_action( 'woocommerce_email_order_details', $order, false, false, $email );
		do_action( 'woocommerce_email_customer_details', $order, false, false, $email );
	}
	echo $dopo; // phpcs:ignore
	do_action( 'woocommerce_email_footer', $email );
	return ob_get_clean();
}
function vtr_mail_testo( $html ) {
	$html = preg_replace( '#<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>#i', '$2 ($1)', $html );
	$html = preg_replace( '#<(br|/p|/li|/h[1-6]|/tr)[^>]*>#i', "\n", $html );
	$html = preg_replace( '#<li[^>]*>#i', '- ', $html );
	$testo = html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' );
	$testo = preg_replace( "/[ \t]+/", ' ', $testo );
	return trim( preg_replace( "/\n\s*\n+/", "\n\n", $testo ) );
}

/* ---------- I testi ---------- */
function vtr_mail_blocco_posa( $c ) {
	$v = array();
	if ( $c['ulisse'] ) {
		$v[] = '<strong>Prato Ulisse:</strong> 20 piantine per metro quadro, a circa 22 cm l\'una dall\'altra. La zolla va a filo del terreno: premi la terra intorno.';
	}
	if ( $c['verbena'] ) {
		$v[] = '<strong>Verbena:</strong> un contenitore per metro quadro. La zolla va a filo del terreno.';
	}
	if ( $c['altre'] ) {
		$v[] = '<strong>Altre piante:</strong> una buca larga il doppio del vaso, il colletto a livello del terreno.';
	}
	return $v;
}

function vtr_mail_corpo( $tipo, $order, $extra = array() ) {
	$n = $order ? esc_html( $order->get_order_number() ) : '';
	$c = $order ? vtr_mail_contenuto( $order ) : null;
	$h = $order ? vtr_mail_ciao( $order ) : '';
	switch ( $tipo ) {

		case 'ricevuto':
			$h  = vtr_mail_p( 'Abbiamo ricevuto il tuo ordine n. ' . $n . ' e il pagamento.' );
			if ( vtr_mail_ritiro( $order ) ) {
				$h .= vtr_mail_p( 'Prepariamo le piante e ti scriviamo quando sono pronte per il ritiro. Prima di quell\'email non passare in vivaio: l\'ordine potrebbe non essere ancora pronto.' );
				$h .= vtr_mail_p( 'Ti aspettiamo in contrada Papazza, a Scicli, dal lunedì al sabato dalle 7:30 alle 12:30.' );
			} else {
				$h .= vtr_mail_p( 'Adesso prepariamo le piante. Le spedizioni partono il lunedì e il martedì, così le piantine non restano ferme in magazzino nel fine settimana. Quando il pacco parte ti mandiamo un\'email per seguirlo.' );
				$h .= vtr_mail_p( 'Intanto puoi preparare il terreno: pulire l\'area, lavorarlo e livellarlo. Così quando arriva il pacco pianti subito. ' . vtr_mail_link( vtr_mail_url( 'dimora' ), 'Come preparare il terreno' ) );
			}
			return $h . vtr_mail_chiusura();

		case 'attesa':
			return $h
				. vtr_mail_p( 'abbiamo ricevuto l\'ordine n. ' . $n . ', ma il pagamento non è ancora confermato. Di solito la verifica si chiude da sola in poco tempo.' )
				. vtr_mail_p( 'Quando arriva la conferma ti mandiamo l\'email di ordine ricevuto e prepariamo le piante. Se tra un giorno non hai ricevuto nulla, rispondi a questa email o chiamaci al ' . VTR_TEL . '.' );

		case 'ritiro':
			return $h
				. vtr_mail_p( 'le piante del tuo ordine n. ' . $n . ' sono pronte. Ti aspettiamo in vivaio:' )
				. vtr_mail_elenco( array(
					'Contrada Papazza, 97018 Scicli (RG) — ' . vtr_mail_link( vtr_mail_url( 'maps' ), 'Apri in Maps' ),
					'Dal lunedì al sabato, dalle 7:30 alle 12:30. La domenica siamo chiusi.',
				) )
				. vtr_mail_p( 'Al ritiro basta dire il numero d\'ordine o il tuo nome. Le piante sono vive: meglio ritirarle nei prossimi giorni e piantarle appena possibile. Se devi aspettare, tienile all\'ombra con la terra umida.' )
				. vtr_mail_p( 'Se non riesci a passare in questi orari, chiamaci al ' . VTR_TEL . ' e troviamo un momento.' );

		case 'completato':
			$stato = vtr_mail_ritiro( $order ) ? 'stato ritirato' : 'stato consegnato';
			$passi = array(
				'<strong>Piantale oggi o domani.</strong> Se devi aspettare, tienile all\'ombra con la terra umida.',
				'<strong>Terreno pulito, lavorato e livellato.</strong> Togli erbacce e sassi, smuovi la terra fino a 30 cm dove si può, passa il rastrello.',
			);
			$posa = vtr_mail_blocco_posa( $c );
			if ( $posa ) {
				$passi[] = '<strong>Distanze.</strong> ' . implode( ' ', $posa );
			}
			$passi[] = '<strong>Annaffia subito e bene.</strong> Nei primi giorni controlla che le zolle non si asciughino, senza lasciare acqua ferma.';
			return $h
				. vtr_mail_p( 'il tuo ordine n. ' . $n . ' è ' . $stato . '. Le piante sono vive: più presto vanno in terra, meglio attecchiscono.' )
				. vtr_mail_elenco( $passi, true )
				. vtr_mail_p( 'Tutti i passaggi, con i consigli per ogni tipo di terreno: ' . vtr_mail_link( vtr_mail_url( 'dimora' ), 'Messa a dimora' ) )
				. vtr_mail_p( 'Se qualcosa non va con le piante arrivate, scrivici entro pochi giorni rispondendo a questa email, con una foto.' );

		case 'settimane':
			$h .= vtr_mail_p( 'è passata una settimana. Finché le piante non mettono radici nel terreno nuovo, l\'acqua è la cosa più importante.' );
			if ( $c['ulisse'] ) {
				$h .= vtr_mail_p( '<strong>Prato Ulisse</strong>' ) . vtr_mail_elenco( array(
					'Annaffia con regolarità finché le piantine non si allargano. Poi l\'acqua che serve cala.',
					'Controlla ogni giorno: annaffia quando le zolle iniziano ad asciugarsi. L\'acqua non deve ristagnare.',
					'Non camminarci sopra finché le piantine non hanno attecchito e iniziato ad allargarsi.',
					'Cresce piano e si allarga di lato, fino a toccare le piantine vicine: è normale che all\'inizio si veda la terra tra un ciuffo e l\'altro.',
					'Sopra i 20 m² consigliamo un impianto di irrigazione.',
				) );
			}
			if ( $c['verbena'] ) {
				$h .= vtr_mail_p( '<strong>Verbena hybrida</strong>' ) . vtr_mail_elenco( array(
					'Nelle prime settimane controlla che il terreno non si asciughi, senza lasciare acqua ferma.',
					'Dopo l\'attecchimento si irriga poco: regge caldo e siccità.',
					'Si allarga in orizzontale e copre il terreno con un tappeto fiorito.',
				) );
			}
			if ( $c['altre'] ) {
				$h .= vtr_mail_p( '<strong>Altre piante</strong>' ) . vtr_mail_elenco( array(
					'Annaffia quando la terra in superficie è asciutta, senza lasciare acqua ferma nel sottovaso o nella buca.',
				) );
			}
			return $h . vtr_mail_p( 'Se il terreno è povero, un ammendante organico aiuta: ' . vtr_mail_link( vtr_mail_url( 'negozio' ), 'terricci e concimi' ) . '. Per un dubbio rispondi a questa email, meglio con una foto.' );

		case 'recensione':
			$nomi  = array_values( $c['prodotti'] );
			$primo = $nomi ? $nomi[0] : 'le tue piante';
			$tempo = $c['prato'] ? 'è passato un mese' : 'sono passate alcune settimane';
			$h    .= vtr_mail_p( $tempo . ' da quando hai ricevuto ' . esc_html( $primo ) . '. Ci piacerebbe sapere com\'è andata.' );
			$h    .= vtr_mail_p( 'Una recensione su Google, com\'è andata davvero, ci aiuta molto: è il modo in cui altre persone della zona trovano il vivaio.' );
			$h    .= vtr_mail_bottone( vtr_mail_url( 'google' ), 'Scrivi una recensione su Google' );
			$link  = array();
			foreach ( $c['prodotti'] as $id => $nome ) {
				$link[] = vtr_mail_link( get_permalink( $id ) . '#reviews', 'Recensisci ' . $nome );
			}
			if ( $link ) {
				$h .= vtr_mail_p( 'Puoi anche lasciare un giudizio sul prodotto che hai comprato, sul nostro sito: ' . implode( ' · ', $link ) );
			}
			return $h . vtr_mail_p( 'Se qualcosa non è andato come speravi, puoi anche rispondere a questa email: vediamo insieme cosa è successo.' );

		case 'annullato':
			return $h . vtr_mail_p( 'il tuo ordine n. ' . $n . ' è stato annullato. Se hai già pagato, il rimborso arriva sullo stesso metodo di pagamento. Se non sei stato tu ad annullarlo, chiamaci al ' . VTR_TEL . '.' );

		case 'fallito':
			return $h
				. vtr_mail_p( 'il pagamento dell\'ordine n. ' . $n . ' non è passato e l\'ordine non è partito.' )
				. vtr_mail_bottone( $order->get_checkout_payment_url(), 'Riprova il pagamento' )
				. vtr_mail_chiusura();

		case 'rimborso':
			$importo = isset( $extra['importo'] ) ? $extra['importo'] : '';
			return $h
				. vtr_mail_p( 'abbiamo rimborsato ' . ( $importo ? wp_kses_post( $importo ) : 'il tuo ordine n. ' . $n ) . ' sul metodo di pagamento che hai usato. Di solito lo vedi sul conto in pochi giorni lavorativi, a seconda della banca.' )
				. vtr_mail_chiusura();

		case 'nota':
			return $h
				. vtr_mail_p( 'ti scriviamo per il tuo ordine n. ' . $n . ':' )
				. '<blockquote style="margin:0 0 16px;padding:12px 18px;background:#f6f2ea;border-radius:12px;">' . wpautop( wptexturize( make_clickable( $extra['nota'] ?? '' ) ) ) . '</blockquote>'
				. vtr_mail_p( 'Per rispondere basta rispondere a questa email.' );

		case 'spedito':
			$h .= vtr_mail_p( 'abbiamo affidato il pacco del tuo ordine n. ' . $n . ' al corriere' . ( ! empty( $extra['corriere'] ) ? ' ' . esc_html( $extra['corriere'] ) : '' ) . '.' );
			if ( ! empty( $extra['tappa'] ) ) {
				$h .= vtr_mail_p( 'Ultimo aggiornamento: ' . esc_html( $extra['tappa'] ) );
			}
			return $h
				. vtr_mail_bottone( vtr_mail_url_ordine( $order ), 'Segui la spedizione' )
				. vtr_mail_p( 'Le piante viaggiano in un box pensato per proteggerle. Quando arriva:' )
				. vtr_mail_elenco( array(
					'apri subito il box e togli le piante;',
					'se non pianti in giornata, tienile all\'ombra e con la terra umida;',
					'piantale prima possibile, meglio entro un giorno.',
				), true )
				. vtr_mail_p( 'Se il terreno non è ancora pronto, ecco ' . vtr_mail_link( vtr_mail_url( 'dimora' ), 'come prepararlo' ) . '.' );

		case 'oggi':
			return $h
				. vtr_mail_p( 'oggi il corriere consegna il tuo ordine n. ' . $n . '. Se puoi, fai trovare qualcuno all\'indirizzo: le piante non devono restare chiuse nel box.' )
				. vtr_mail_p( 'Appena arriva, apri il box e metti le piante all\'ombra.' )
				. vtr_mail_bottone( vtr_mail_url_ordine( $order ), 'Segui la consegna' );

		case 'problema':
			return $h
				. vtr_mail_p( 'il corriere ci segnala un problema con la consegna del tuo ordine n. ' . $n . ( ! empty( $extra['tappa'] ) ? ': ' . esc_html( $extra['tappa'] ) : '' ) . '.' )
				. vtr_mail_p( 'Controlla la spedizione per sapere se è previsto un nuovo passaggio. Le piante sono vive e non possono restare ferme a lungo, quindi chiamaci subito al ' . VTR_TEL . ' o rispondi a questa email: ci mettiamo in contatto con il corriere.' )
				. vtr_mail_bottone( vtr_mail_url_ordine( $order ), 'Vedi la spedizione' );
	}
	return '';
}

/* ---------- Stato "Pronto per il ritiro" ---------- */
add_action( 'init', function () {
	register_post_status( 'wc-pronto-ritiro', array(
		'label'                     => 'Pronto per il ritiro',
		'public'                    => false,
		'exclude_from_search'       => false,
		'show_in_admin_all_list'    => true,
		'show_in_admin_status_list' => true,
		/* translators: %s: numero ordini */
		'label_count'               => _n_noop( 'Pronto per il ritiro <span class="count">(%s)</span>', 'Pronti per il ritiro <span class="count">(%s)</span>', 'hello-vivaio' ),
	) );
} );
add_filter( 'wc_order_statuses', function ( $stati ) {
	$nuovi = array();
	foreach ( $stati as $chiave => $nome ) {
		$nuovi[ $chiave ] = $nome;
		if ( 'wc-processing' === $chiave ) {
			$nuovi['wc-pronto-ritiro'] = 'Pronto per il ritiro';
		}
	}
	return $nuovi;
} );
add_filter( 'woocommerce_order_is_paid_statuses', function ( $s ) {
	$s[] = 'pronto-ritiro';
	return $s;
} );
add_filter( 'woocommerce_reports_order_statuses', function ( $s ) {
	if ( is_array( $s ) ) {
		$s[] = 'pronto-ritiro';
	}
	return $s;
} );
foreach ( array( 'bulk_actions-edit-shop_order', 'bulk_actions-woocommerce_page_wc-orders' ) as $vtr_filtro ) {
	add_filter( $vtr_filtro, function ( $azioni ) {
		$azioni['mark_pronto-ritiro'] = 'Segna come pronto per il ritiro';
		return $azioni;
	} );
}
add_filter( 'woocommerce_email_actions', function ( $azioni ) {
	$azioni[] = 'woocommerce_order_status_pronto-ritiro';
	return $azioni;
} );

/* ---------- Classi email ---------- */
function vtr_mail_stacca( $oggetto ) {
	global $wp_filter;
	foreach ( $wp_filter as $hook => $wp_hook ) {
		foreach ( $wp_hook->callbacks as $priorita => $funzioni ) {
			foreach ( $funzioni as $f ) {
				if ( is_array( $f['function'] ) && $f['function'][0] === $oggetto ) {
					remove_action( $hook, $f['function'], $priorita );
				}
			}
		}
	}
}

add_filter( 'woocommerce_email_classes', function ( $emails ) {
	if ( ! class_exists( 'WC_Email_Customer_Processing_Order' ) ) {
		return $emails;
	}

	if ( ! class_exists( 'VTR_Mail_Ricevuto' ) ) {

		class VTR_Mail_Ricevuto extends WC_Email_Customer_Processing_Order {
			public function get_default_subject() { return 'Ordine n. {order_number} ricevuto'; }
			public function get_default_heading() {
				$nome = $this->object ? trim( $this->object->get_billing_first_name() ) : '';
				return $nome ? 'Grazie, ' . $nome : 'Grazie per il tuo ordine';
			}
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'ricevuto', $this->object ), $this->object ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Attesa extends WC_Email_Customer_On_Hold_Order {
			public function get_default_subject() { return 'Ordine n. {order_number}: pagamento in verifica'; }
			public function get_default_heading() { return 'Stiamo aspettando la conferma del pagamento'; }
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'attesa', $this->object ), $this->object ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Completato extends WC_Email_Customer_Completed_Order {
			public function get_default_subject() { return 'Le tue piante sono arrivate: cosa fare adesso'; }
			public function get_default_heading() { return 'Ora tocca a te piantarle'; }
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'completato', $this->object ), $this->object, false ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Annullato extends WC_Email_Customer_Cancelled_Order {
			public function get_default_subject() { return 'Ordine n. {order_number} annullato'; }
			public function get_default_heading() { return 'Ordine annullato'; }
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'annullato', $this->object ), $this->object, false ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Fallito extends WC_Email_Customer_Failed_Order {
			public function get_default_subject() { return 'Il pagamento dell\'ordine n. {order_number} non è andato a buon fine'; }
			public function get_default_heading() { return 'Pagamento non riuscito'; }
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'fallito', $this->object ), $this->object, false ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Rimborso extends WC_Email_Customer_Refunded_Order {
			public function get_default_subject( $partial = false ) { return 'Rimborso dell\'ordine n. {order_number}'; }
			public function get_default_heading( $partial = false ) { return 'Rimborso effettuato'; }
			public function get_content_html() {
				$importo = '';
				if ( $this->refund ) {
					$importo = wc_price( $this->refund->get_amount(), array( 'currency' => $this->object->get_currency() ) );
				}
				return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'rimborso', $this->object, array( 'importo' => $importo ) ), $this->object, false );
			}
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Nota extends WC_Email_Customer_Note {
			public function get_default_subject() { return 'Un messaggio sul tuo ordine n. {order_number}'; }
			public function get_default_heading() { return 'Un messaggio dal vivaio'; }
			public function get_content_html() { return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( 'nota', $this->object, array( 'nota' => $this->customer_note ) ), $this->object, false ); }
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Account extends WC_Email_Customer_New_Account {
			public function get_default_subject() { return 'Il tuo account su Vivai Torre Rosada Garden'; }
			public function get_default_heading() { return 'Il tuo account è pronto'; }
			public function get_content_html() {
				$url = ! empty( $this->set_password_url ) ? $this->set_password_url : wc_get_page_permalink( 'myaccount' );
				$h   = vtr_mail_p( 'Ciao,' )
					. vtr_mail_p( 'il tuo account è pronto. Nel tuo account ritrovi gli ordini e l\'indirizzo di spedizione salvato.' );
				$h  .= ! empty( $this->set_password_url ) ? vtr_mail_bottone( $url, 'Scegli la password' ) : vtr_mail_bottone( $url, 'Vai al tuo account' );
				return vtr_mail_html( $this, $this->get_heading(), $h );
			}
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Password extends WC_Email_Customer_Reset_Password {
			public function get_default_subject() { return 'Reimposta la password'; }
			public function get_default_heading() { return 'Reimposta la password'; }
			public function get_content_html() {
				$url = add_query_arg( array( 'key' => $this->reset_key, 'id' => $this->user_id, 'login' => rawurlencode( $this->user_login ) ), wc_get_endpoint_url( 'lost-password', '', wc_get_page_permalink( 'myaccount' ) ) );
				$h   = vtr_mail_p( 'Ciao,' )
					. vtr_mail_p( 'qualcuno ha chiesto di reimpostare la password del tuo account. Se sei stato tu:' )
					. vtr_mail_bottone( $url, 'Scegli una nuova password' )
					. vtr_mail_p( 'Se non sei stato tu, ignora questa email: la password resta quella di prima.' );
				return vtr_mail_html( $this, $this->get_heading(), $h );
			}
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		/* Email nuove, sullo stesso schema. */
		abstract class VTR_Mail_Base extends WC_Email {
			public $vtr_tipo = '';
			public $vtr_extra = array();
			public $vtr_dettagli = true;
			public $vtr_stop = false;
			public function __construct() {
				$this->customer_email = true;
				$this->placeholders   = array( '{order_date}' => '', '{order_number}' => '' );
				parent::__construct();
			}
			protected function prepara( $order_id ) {
				$this->setup_locale();
				$this->object = wc_get_order( $order_id );
				if ( ! $this->object ) {
					return false;
				}
				$this->recipient                      = $this->object->get_billing_email();
				$this->placeholders['{order_date}']   = wc_format_datetime( $this->object->get_date_created() );
				$this->placeholders['{order_number}'] = $this->object->get_order_number();
				return $this->is_enabled() && $this->get_recipient();
			}
			protected function spedisci() {
				$ok = $this->send( $this->get_recipient(), $this->get_subject(), $this->get_content(), $this->get_headers(), $this->get_attachments() );
				$this->restore_locale();
				return $ok;
			}
			public function get_content_html() {
				$dopo = $this->vtr_stop ? vtr_mail_piede_stop( $this->object ) : '';
				return vtr_mail_html( $this, $this->get_heading(), vtr_mail_corpo( $this->vtr_tipo, $this->object, $this->vtr_extra ), $this->object, $this->vtr_dettagli, $dopo );
			}
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}

		class VTR_Mail_Ritiro extends VTR_Mail_Base {
			public function __construct() {
				$this->id          = 'vtr_pronto_ritiro';
				$this->title       = 'Pronto per il ritiro';
				$this->description = 'Parte quando l\'ordine passa allo stato "Pronto per il ritiro".';
				$this->vtr_tipo    = 'ritiro';
				parent::__construct();
				add_action( 'woocommerce_order_status_pronto-ritiro_notification', array( $this, 'trigger' ), 10, 2 );
			}
			public function get_default_subject() { return 'Il tuo ordine n. {order_number} è pronto'; }
			public function get_default_heading() { return 'Puoi passare a ritirarlo'; }
			public function trigger( $order_id, $order = false ) {
				if ( $this->prepara( $order_id ) ) {
					$this->spedisci();
				} else {
					$this->restore_locale();
				}
			}
		}

		class VTR_Mail_Settimane extends VTR_Mail_Base {
			public function __construct() {
				$this->id           = 'vtr_prime_settimane';
				$this->title        = 'Consigli dopo 7 giorni';
				$this->description  = 'Parte 7 giorni dopo la consegna o il ritiro.';
				$this->vtr_tipo     = 'settimane';
				$this->vtr_dettagli = false;
				$this->vtr_stop     = true;
				parent::__construct();
			}
			public function get_default_subject() { return 'Una settimana dopo: come stanno le piante?'; }
			public function get_default_heading() { return 'Le prime settimane sono quelle che contano'; }
			public function trigger( $order_id ) {
				if ( $this->prepara( $order_id ) && 'completed' === $this->object->get_status() && ! vtr_mail_disiscritto( $this->object->get_billing_email() ) ) {
					$this->spedisci();
				} else {
					$this->restore_locale();
				}
			}
		}

		class VTR_Mail_Recensione extends VTR_Mail_Base {
			public function __construct() {
				$this->id           = 'vtr_recensione';
				$this->title        = 'Richiesta di recensione';
				$this->description  = 'Parte 30 giorni dopo la consegna per i prati, 14 per le altre piante.';
				$this->vtr_tipo     = 'recensione';
				$this->vtr_dettagli = false;
				$this->vtr_stop     = true;
				parent::__construct();
			}
			public function get_default_subject() {
				$c = $this->object ? vtr_mail_contenuto( $this->object ) : array( 'prato' => true );
				return $c['prato'] ? 'Com\'è venuto il tuo prato?' : 'Com\'è venuto il tuo giardino?';
			}
			public function get_default_heading() { return 'Ci racconti com\'è andata?'; }
			public function trigger( $order_id ) {
				if ( $this->prepara( $order_id ) && 'completed' === $this->object->get_status() && ! vtr_mail_disiscritto( $this->object->get_billing_email() ) ) {
					$this->spedisci();
				} else {
					$this->restore_locale();
				}
			}
		}
	}

	$sostituisci = array(
		'WC_Email_Customer_Processing_Order' => 'VTR_Mail_Ricevuto',
		'WC_Email_Customer_On_Hold_Order'    => 'VTR_Mail_Attesa',
		'WC_Email_Customer_Completed_Order'  => 'VTR_Mail_Completato',
		'WC_Email_Customer_Cancelled_Order'  => 'VTR_Mail_Annullato',
		'WC_Email_Customer_Failed_Order'     => 'VTR_Mail_Fallito',
		'WC_Email_Customer_Refunded_Order'   => 'VTR_Mail_Rimborso',
		'WC_Email_Customer_Note'             => 'VTR_Mail_Nota',
		'WC_Email_Customer_New_Account'      => 'VTR_Mail_Account',
		'WC_Email_Customer_Reset_Password'   => 'VTR_Mail_Password',
	);
	foreach ( $sostituisci as $chiave => $classe ) {
		if ( isset( $emails[ $chiave ] ) && ! ( $emails[ $chiave ] instanceof $classe ) ) {
			vtr_mail_stacca( $emails[ $chiave ] );
			$emails[ $chiave ] = new $classe();
		}
	}
	$emails['VTR_Mail_Ritiro']     = new VTR_Mail_Ritiro();
	$emails['VTR_Mail_Settimane']  = new VTR_Mail_Settimane();
	$emails['VTR_Mail_Recensione'] = new VTR_Mail_Recensione();
	return $emails;
}, 20 );

/* ---------- Tracking PaccoFacile: tre email al posto di quella generica ---------- */
add_filter( 'woocommerce_email_classes', function ( $emails ) {
	if ( ! isset( $emails['PFWC_Tracking_Info_Order_Email'] ) || ! class_exists( 'PFWC_Tracking_Info_Order_Email' ) ) {
		return $emails;
	}
	if ( ! class_exists( 'VTR_Mail_Tracking' ) ) {
		class VTR_Mail_Tracking extends PFWC_Tracking_Info_Order_Email {
			public $vtr_momento = 'spedito';
			public $vtr_tappa   = '';
			public function trigger( $order_id, $response_tracking ) {
				$order = wc_get_order( $order_id );
				if ( ! $order ) {
					return;
				}
				$tappe = isset( $response_tracking['elenco']['checkpoints'] ) && is_array( $response_tracking['elenco']['checkpoints'] ) ? $response_tracking['elenco']['checkpoints'] : array();
				if ( ! $tappe ) {
					return;
				}
				// Le date arrivano come "gg/mm/aaaa hh:mm" o in formato ISO: ordino solo se si leggono tutte.
				$quando = array();
				foreach ( $tappe as $i => $t ) {
					$d = preg_replace( '#^(\d{1,2})/(\d{1,2})/(\d{4})#', '$3-$2-$1', trim( (string) ( $t['checkpoint_time'] ?? '' ) ) );
					$quando[ $i ] = strtotime( $d );
				}
				if ( ! in_array( false, $quando, true ) ) {
					array_multisort( $quando, SORT_ASC, $tappe );
				}
				$ultima = end( $tappe );
				$tag    = strtolower( (string) ( $ultima['tag'] ?? '' ) );
				$this->vtr_tappa = trim( ( $ultima['message'] ?? '' ) . ( ! empty( $ultima['city'] ) ? ' (' . $ultima['city'] . ')' : '' ) );

				if ( 'delivered' === $tag ) {
					if ( in_array( $order->get_status(), array( 'processing', 'on-hold' ), true ) ) {
						$order->update_status( 'completed', 'Consegnato secondo il tracking PaccoFacile.' );
					}
					return;
				}
				if ( 'intransit' === $tag ) {
					$momento = 'spedito';
				} elseif ( 'outfordelivery' === $tag ) {
					$momento = 'oggi';
				} elseif ( in_array( $tag, array( 'attemptfail', 'exception', 'expired' ), true ) ) {
					$momento = 'problema';
				} else {
					return;
				}
				$chiave = '_vtr_tracking_' . $momento . ( 'problema' === $momento ? '_' . md5( $this->vtr_tappa ) : '' );
				if ( $order->get_meta( $chiave ) ) {
					return;
				}
				$this->vtr_momento = $momento;
				$this->object      = $order;
				$this->tracking_info = $response_tracking;
				$this->placeholders['{order_number}'] = $order->get_order_number();
				$this->placeholders['{order_date}']   = wc_format_datetime( $order->get_date_created() );
				if ( ! $this->is_enabled() || ! $this->get_recipient() ) {
					return;
				}
				$this->setup_locale();
				$ok = $this->send( $this->get_recipient(), $this->get_subject(), $this->get_content(), $this->get_headers(), $this->get_attachments() );
				$this->restore_locale();
				if ( $ok ) {
					$order->update_meta_data( $chiave, time() );
					$order->save();
				}
			}
			public function get_recipient() {
				return $this->object ? $this->object->get_billing_email() : '';
			}
			public function get_subject() {
				$n = $this->object ? $this->object->get_order_number() : '';
				switch ( $this->vtr_momento ) {
					case 'oggi':
						return 'Il tuo pacco arriva oggi';
					case 'problema':
						return 'Ordine n. ' . $n . ': la consegna non è riuscita';
				}
				return 'Il tuo ordine n. ' . $n . ' è partito';
			}
			public function get_heading() {
				switch ( $this->vtr_momento ) {
					case 'oggi':
						return 'Il corriere è in consegna';
					case 'problema':
						return 'Il corriere non ha potuto consegnare';
				}
				return 'Le piante sono in viaggio';
			}
			public function get_content_html() {
				$corriere = '';
				$servizio = $this->object ? json_decode( (string) $this->object->get_meta( 'paccofacile_shipping_service' ), true ) : null;
				if ( is_array( $servizio ) && ! empty( $servizio['carrier_name'] ) ) {
					$corriere = $servizio['carrier_name'];
				}
				$corpo = vtr_mail_corpo( $this->vtr_momento, $this->object, array( 'tappa' => $this->vtr_tappa, 'corriere' => $corriere ) );
				return vtr_mail_html( $this, $this->get_heading(), $corpo, $this->object, 'spedito' === $this->vtr_momento );
			}
			public function get_content_plain() { return vtr_mail_testo( $this->get_content_html() ); }
		}
	}
	if ( ! ( $emails['PFWC_Tracking_Info_Order_Email'] instanceof VTR_Mail_Tracking ) ) {
		vtr_mail_stacca( $emails['PFWC_Tracking_Info_Order_Email'] );
		$emails['PFWC_Tracking_Info_Order_Email'] = new VTR_Mail_Tracking();
	}
	return $emails;
}, 30 );

/* ---------- Programmazione: consigli dopo 7 giorni, recensione dopo 30/14 ---------- */
add_action( 'woocommerce_order_status_completed', function ( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order || $order->get_meta( '_vtr_mail_programmate' ) || ! function_exists( 'as_schedule_single_action' ) ) {
		return;
	}
	$c = vtr_mail_contenuto( $order );
	as_schedule_single_action( time() + 7 * DAY_IN_SECONDS, 'vtr_mail_settimane', array( 'order_id' => (int) $order_id ), 'vtr-mail' );
	as_schedule_single_action( time() + ( $c['prato'] ? 30 : 14 ) * DAY_IN_SECONDS, 'vtr_mail_recensione', array( 'order_id' => (int) $order_id ), 'vtr-mail' );
	$order->update_meta_data( '_vtr_mail_programmate', time() );
	$order->save();
}, 20 );
add_action( 'vtr_mail_settimane', function ( $order_id ) {
	$emails = WC()->mailer()->get_emails();
	if ( isset( $emails['VTR_Mail_Settimane'] ) ) {
		$emails['VTR_Mail_Settimane']->trigger( $order_id );
	}
} );
add_action( 'vtr_mail_recensione', function ( $order_id ) {
	$emails = WC()->mailer()->get_emails();
	if ( isset( $emails['VTR_Mail_Recensione'] ) ) {
		$emails['VTR_Mail_Recensione']->trigger( $order_id );
	}
} );

/* ---------- Recensioni nella scheda prodotto (servono al link dell'email) ---------- */
add_action( 'woocommerce_after_single_product_summary', function () {
	if ( comments_open() ) {
		echo '<section class="vtr-recensioni">';
		comments_template();
		echo '</section>';
	}
}, 25 );

/* =====================================================================
 * PAGINE LEGALI, RECESSO ONLINE E CONSENSO COOKIE (3.10.0)
 * - Funzione di recesso online (art. 54-bis Codice del Consumo, dal 19/06/2026):
 *   pagina /recedi-dal-contratto/ con [vtr_recesso], bottone "Conferma recesso",
 *   ricevuta via email con contenuto, data e ora.
 * - Consenso cookie: statistiche Jetpack e attribuzione ordini WooCommerce
 *   partono solo dopo "Accetta". Il banner è lato browser (funziona con la cache).
 * ===================================================================== */

/* ---------- Recesso online ---------- */
function vtr_recesso_url( $args = array() ) {
	return add_query_arg( $args, home_url( '/recedi-dal-contratto/' ) );
}

add_shortcode( 'vtr_recesso', function () {
	$esito = isset( $_GET['recesso'] ) ? sanitize_key( wp_unslash( $_GET['recesso'] ) ) : '';
	ob_start();
	if ( 'ok' === $esito ) {
		$quando = isset( $_GET['t'] ) ? absint( $_GET['t'] ) : 0;
		echo '<div class="vtr-recesso-esito" role="status"><h2>Recesso ricevuto</h2><p>Abbiamo registrato la tua richiesta di recesso' . ( $quando ? ' il ' . esc_html( mb_strtolower( wp_date( 'j F Y \a\l\l\e H:i', $quando ) ) ) : '' ) . '. Ti abbiamo mandato per email la ricevuta con il contenuto della richiesta, la data e l\'ora.</p><p>Ora puoi restituire le piante: trovi come fare nella pagina <a href="' . esc_url( home_url( '/recesso-e-resi/' ) ) . '">Diritto di recesso e resi</a>.</p></div>';
		return ob_get_clean();
	}
	$messaggi = array(
		'nonvalido' => 'Non troviamo un ordine con questo numero e questa email. Controlla i dati: l\'email è quella usata per l\'ordine.',
		'campi'     => 'Compila nome, numero d\'ordine ed email.',
		'troppi'    => 'Hai inviato troppe richieste in poco tempo. Riprova tra qualche minuto o scrivici a vivaitorrerosadagarden@gmail.com.',
		'scaduto'   => 'La pagina è rimasta aperta a lungo. Ricarica la pagina e invia di nuovo la richiesta.',
	);
	if ( isset( $messaggi[ $esito ] ) ) {
		echo '<p class="vtr-recesso-errore" role="alert">' . esc_html( $messaggi[ $esito ] ) . '</p>';
	}
	$ordine = isset( $_GET['ordine'] ) ? absint( $_GET['ordine'] ) : '';
	$email  = '';
	if ( $ordine && is_user_logged_in() ) {
		$o = wc_get_order( $ordine );
		if ( $o && (int) $o->get_customer_id() === get_current_user_id() ) {
			$email = $o->get_billing_email();
		}
	}
	?>
	<form class="vtr-recesso" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="vtr_recesso">
		<?php wp_nonce_field( 'vtr_recesso', 'vtr_recesso_nonce' ); ?>
		<p class="vtr-recesso-hp" aria-hidden="true"><label>Lascia vuoto <input type="text" name="sito" tabindex="-1" autocomplete="off"></label></p>
		<p><label for="vtr-r-nome">Nome e cognome</label><input id="vtr-r-nome" type="text" name="nome" required autocomplete="name"></p>
		<p><label for="vtr-r-ordine">Numero d'ordine</label><input id="vtr-r-ordine" type="text" name="ordine" inputmode="numeric" required value="<?php echo esc_attr( $ordine ); ?>"></p>
		<p><label for="vtr-r-email">Email usata per l'ordine</label><input id="vtr-r-email" type="email" name="email" required autocomplete="email" value="<?php echo esc_attr( $email ); ?>"></p>
		<p><label for="vtr-r-prodotti">Da quali prodotti vuoi recedere? <span>Lascia vuoto se recedi da tutto l'ordine</span></label><textarea id="vtr-r-prodotti" name="prodotti" rows="3"></textarea></p>
		<p><button type="submit" class="vtr-btn">Conferma recesso</button></p>
		<p class="vtr-recesso-nota">Premendo "Conferma recesso" invii la dichiarazione di recesso. Ti mandiamo subito la ricevuta all'email indicata.</p>
	</form>
	<?php
	return ob_get_clean();
} );

function vtr_recesso_gestisci() {
	$torna = function ( $esito, $extra = array() ) {
		wp_safe_redirect( vtr_recesso_url( array_merge( array( 'recesso' => $esito ), $extra ) ) . '#recesso' );
		exit;
	};
	if ( ! isset( $_POST['vtr_recesso_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['vtr_recesso_nonce'] ) ), 'vtr_recesso' ) ) {
		$torna( 'scaduto' );
	}
	if ( ! empty( $_POST['sito'] ) ) {
		$torna( 'nonvalido' );
	}
	$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$chiave = 'vtr_recesso_' . md5( $ip );
	$tentativi = (int) get_transient( $chiave );
	if ( $tentativi >= 6 ) {
		$torna( 'troppi' );
	}
	set_transient( $chiave, $tentativi + 1, HOUR_IN_SECONDS );

	$nome     = isset( $_POST['nome'] ) ? sanitize_text_field( wp_unslash( $_POST['nome'] ) ) : '';
	$numero   = isset( $_POST['ordine'] ) ? absint( preg_replace( '/\D/', '', wp_unslash( $_POST['ordine'] ) ) ) : 0;
	$email    = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$prodotti = isset( $_POST['prodotti'] ) ? sanitize_textarea_field( wp_unslash( $_POST['prodotti'] ) ) : '';
	if ( '' === $nome || ! $numero || ! is_email( $email ) ) {
		$torna( 'campi' );
	}
	$order = wc_get_order( $numero );
	if ( ! $order || $order instanceof WC_Order_Refund || strtolower( $order->get_billing_email() ) !== strtolower( $email )
		|| ! in_array( $order->get_status(), array( 'processing', 'pronto-ritiro', 'completed', 'on-hold' ), true ) ) {
		$torna( 'nonvalido' );
	}
	// Una richiesta ogni 10 minuti per ordine, al massimo 5 in tutto: evita invii ripetuti.
	$gia = array_values( array_filter( (array) $order->get_meta( '_vtr_recesso' ), 'is_array' ) );
	$ultima = $gia ? end( $gia ) : null;
	if ( count( $gia ) >= 5 || ( is_array( $ultima ) && ! empty( $ultima['quando'] ) && time() - (int) $ultima['quando'] < 10 * MINUTE_IN_SECONDS ) ) {
		$torna( 'troppi' );
	}

	$ora    = time();
	$quando = mb_strtolower( wp_date( 'j F Y \a\l\l\e H:i:s', $ora ) );
	$cosa   = '' !== $prodotti ? $prodotti : 'Tutti i prodotti dell\'ordine';
	$order->add_order_note( sprintf( "RECESSO ricevuto online il %s.\nNome: %s\nEmail: %s\nProdotti: %s", $quando, $nome, $email, $cosa ) );
	$registro   = $gia;
	$registro[] = array( 'quando' => $ora, 'nome' => $nome, 'email' => $email, 'prodotti' => $cosa );
	$order->update_meta_data( '_vtr_recesso', $registro );
	$order->save();

	$righe = '<table cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;margin:0 0 16px;">'
		. '<tr><td style="background:#f6f2ea;width:38%;"><strong>Data e ora</strong></td><td style="background:#f6f2ea;">' . esc_html( $quando ) . '</td></tr>'
		. '<tr><td><strong>Ordine</strong></td><td>n. ' . esc_html( $order->get_order_number() ) . ' del ' . esc_html( wc_format_datetime( $order->get_date_created() ) ) . '</td></tr>'
		. '<tr><td style="background:#f6f2ea;"><strong>Nome</strong></td><td style="background:#f6f2ea;">' . esc_html( $nome ) . '</td></tr>'
		. '<tr><td><strong>Email</strong></td><td>' . esc_html( $email ) . '</td></tr>'
		. '<tr><td style="background:#f6f2ea;"><strong>Prodotti</strong></td><td style="background:#f6f2ea;">' . nl2br( esc_html( $cosa ) ) . '</td></tr>'
		. '</table>';

	$mailer = WC()->mailer();
	$corpo  = vtr_mail_p( 'Ciao ' . esc_html( $nome ) . ',' )
		. vtr_mail_p( 'abbiamo ricevuto la tua dichiarazione di recesso. Questa email è la ricevuta, con il contenuto della richiesta:' )
		. $righe
		. vtr_mail_p( '<strong>Cosa fare adesso:</strong> restituisci le piante entro 14 giorni, riportandole in vivaio (contrada Papazza, Scicli, dal lunedì al sabato 7:30–12:30) o spedendole allo stesso indirizzo. Le spese di restituzione sono a tuo carico. Conservale all\'ombra con la terra umida fino alla restituzione.' )
		. vtr_mail_p( 'Ti rimborsiamo entro 14 giorni da oggi, con lo stesso metodo di pagamento. Possiamo attendere di ricevere le piante, o la prova che le hai spedite, prima di fare il rimborso.' )
		. vtr_mail_p( 'Tutte le condizioni: ' . vtr_mail_link( home_url( '/recesso-e-resi/' ), 'Diritto di recesso e resi' ) )
		. vtr_mail_chiusura();
	$mailer->send( $email, 'Ricevuta del recesso – ordine n. ' . $order->get_order_number(), $mailer->wrap_message( 'Recesso ricevuto', $corpo ) );

	$admin = get_option( 'woocommerce_email_from_address', get_option( 'admin_email' ) );
	$avviso = vtr_mail_p( 'È arrivata una richiesta di recesso online.' ) . $righe
		. vtr_mail_p( vtr_mail_link( $order->get_edit_order_url(), 'Apri l\'ordine' ) );
	$mailer->send( $admin, 'Recesso ricevuto – ordine n. ' . $order->get_order_number(), $mailer->wrap_message( 'Nuovo recesso', $avviso ) );

	$torna( 'ok', array( 't' => $ora ) );
}
add_action( 'admin_post_vtr_recesso', 'vtr_recesso_gestisci' );
add_action( 'admin_post_nopriv_vtr_recesso', 'vtr_recesso_gestisci' );

/* Link "Recedere dal contratto qui" accanto agli ordini nell'account. */
add_filter( 'woocommerce_my_account_my_orders_actions', function ( $azioni, $order ) {
	if ( in_array( $order->get_status(), array( 'processing', 'pronto-ritiro', 'completed', 'on-hold' ), true ) ) {
		$azioni['vtr_recesso'] = array( 'url' => vtr_recesso_url( array( 'ordine' => $order->get_id() ) ), 'name' => 'Recedere dal contratto qui' );
	}
	return $azioni;
}, 10, 2 );
add_action( 'woocommerce_order_details_after_order_table', function ( $order ) {
	if ( is_account_page() && in_array( $order->get_status(), array( 'processing', 'pronto-ritiro', 'completed', 'on-hold' ), true ) ) {
		echo '<p class="vtr-acc-recesso"><a href="' . esc_url( vtr_recesso_url( array( 'ordine' => $order->get_id() ) ) ) . '">Recedere dal contratto qui</a></p>';
	}
}, 5 );

/* ---------- Consenso cookie ---------- */
// Statistiche Jetpack: gli script escono come text/plain e partono solo dopo il consenso.
add_filter( 'script_loader_tag', function ( $tag, $handle ) {
	if ( in_array( $handle, array( 'jetpack-stats', 'jp-tracks' ), true ) && ! is_admin() ) {
		$tag = str_replace( '<script ', '<script type="text/plain" data-vtr-consenso="statistiche" ', $tag );
	}
	return $tag;
}, 99, 2 );
// Attribuzione degli ordini WooCommerce (cookie sbjs_*): spenta finché non c'è il consenso.
add_filter( 'wc_order_attribution_allow_tracking', '__return_false' );

add_action( 'wp_footer', function () {
	if ( is_admin() ) {
		return;
	}
	?>
	<div class="vtr-cookie" role="dialog" aria-modal="false" aria-labelledby="vtr-cookie-titolo" hidden>
		<p id="vtr-cookie-titolo" class="vtr-cookie-titolo">Cookie</p>
		<p>Usiamo cookie necessari per carrello e pagamenti. Con il tuo consenso usiamo anche cookie statistici per contare le visite e capire da dove arrivano gli ordini. <a href="<?php echo esc_url( home_url( '/cookie-policy/' ) ); ?>">Cookie policy</a></p>
		<div class="vtr-cookie-bottoni">
			<button type="button" class="vtr-btn vtr-cookie-no" data-scelta="no">Rifiuta</button>
			<button type="button" class="vtr-btn vtr-cookie-si" data-scelta="si">Accetta</button>
		</div>
	</div>
	<script>
	(function () {
		var NOME = 'vtr_consenso', banner = document.querySelector('.vtr-cookie');
		function leggi() { var m = document.cookie.match(/(?:^|; )vtr_consenso=(si|no)/); return m ? m[1] : null; }
		function salva(v) { document.cookie = NOME + '=' + v + ';path=/;max-age=' + (60 * 60 * 24 * 182) + ';SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : ''); }
		function attiva() {
			document.querySelectorAll('script[type="text/plain"][data-vtr-consenso="statistiche"]').forEach(function (s) {
				var n = document.createElement('script');
				for (var i = 0; i < s.attributes.length; i++) { var a = s.attributes[i]; if (a.name !== 'type' && a.name !== 'data-vtr-consenso') n.setAttribute(a.name, a.value); }
				if (!s.src) n.text = s.text;
				s.parentNode.replaceChild(n, s);
			});
			if (window.wc_order_attribution && typeof window.wc_order_attribution.setOrderTracking === 'function') { window.wc_order_attribution.setOrderTracking(true); }
		}
		function pulisci() {
			document.cookie.split('; ').forEach(function (c) {
				var k = c.split('=')[0];
				if (/^(sbjs_|tk_)/.test(k)) { ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (d) { document.cookie = k + '=;path=/;max-age=0' + (d ? ';domain=' + d : ''); }); }
			});
		}
		function mostra() { if (banner) { banner.hidden = false; } }
		if (banner) {
			banner.addEventListener('click', function (e) {
				var b = e.target.closest('[data-scelta]'); if (!b) return;
				var prima = leggi(), v = b.getAttribute('data-scelta');
				salva(v); banner.hidden = true;
				if (v === 'si') { attiva(); } else { pulisci(); if (prima === 'si') location.reload(); }
			});
		}
		document.addEventListener('click', function (e) { if (e.target.closest('[data-vtr-cookie]')) { e.preventDefault(); mostra(); } });
		var scelta = leggi();
		if (scelta === 'si') attiva(); else if (scelta === null) mostra();
	})();
	</script>
	<?php
}, 50 );

/* ---------- Pagine legali di WooCommerce e WordPress ---------- */
// Privacy policy di WordPress e testo al pagamento.
add_filter( 'woocommerce_get_privacy_policy_text', function ( $testo, $tipo ) {
	if ( 'checkout' === $tipo ) {
		return 'Usiamo i tuoi dati per gestire l\'ordine e l\'assistenza, come descritto nella [privacy_policy].';
	}
	return $testo;
}, 10, 2 );
add_filter( 'woocommerce_get_terms_and_conditions_checkbox_text', function () {
	return 'Ho letto e accetto i [terms]';
} );

/* =========================================================================
 * VELOCITÀ (3.11.0)
 * ====================================================================== */

/**
 * Foto piccole della home (riquadri dei reparti e foto affiancate dei giardini):
 * Elementor le dichiara larghe come lo schermo, così il telefono scaricava la versione da 800 px
 * per un riquadro da 110 px. Qui, dopo la riscrittura delle immagini di Jetpack, diciamo al browser la larghezza vera
 * e le carichiamo solo vicino allo schermo.
 */
add_filter( 'the_content', function ( $html ) {
	if ( is_admin() || ! is_front_page() || false === strpos( $html, '<img' ) ) {
		return $html;
	}
	$regole = array(
		'/vtr-(fiorite|siepi|sempreverdi|frutto|aromatiche|rampicanti|bordure|grasse|appartamento|strane|regalo|terricci)\.webp/' => array( '(max-width: 767px) 30vw, 220px', array( 240, 360, 480, 600 ) ),
		'/vtr-piscina-(terrazza|portico)\.webp/' => array( '(max-width: 767px) 45vw, 330px', array( 360, 480, 720, 1024 ) ),
	);
	return preg_replace_callback( '/<img\b[^>]*>/', function ( $m ) use ( $regole ) {
		$tag = $m[0];
		if ( ! preg_match( '/\ssrc="([^"]*)"/', $tag, $src ) ) {
			return $tag;
		}
		foreach ( $regole as $schema => $r ) {
			if ( preg_match( $schema, $src[1] ) ) {
				// Misure intermedie dal servizio immagini di WordPress.com (Jetpack ne offre solo 222 e 600 px).
				$base   = strtok( html_entity_decode( $src[1] ), '?' );
				$srcset = implode( ', ', array_map( function ( $w ) use ( $base ) {
					return esc_url( add_query_arg( array( 'w' => $w, 'ssl' => 1 ), $base ) ) . ' ' . $w . 'w';
				}, $r[1] ) );
				$tag = preg_replace( '/\s(sizes|srcset|loading|fetchpriority)="[^"]*"/', '', $tag );
				return preg_replace( '/^<img\b/', '<img loading="lazy" sizes="' . $r[0] . '" srcset="' . $srcset . '"', $tag );
			}
		}
		return $tag;
	}, $html );
}, PHP_INT_MAX );

/** Scheda prodotto: righe di miniature della galleria, per riservare subito il loro spazio (niente salti). */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	$p = wc_get_product( get_queried_object_id() );
	$n = $p ? count( $p->get_gallery_image_ids() ) : 0;
	if ( $n > 0 ) {
		wp_add_inline_style( 'hello-vivaio', '.woocommerce-product-gallery{--vtr-righe:' . (int) ceil( ( $n + 1 ) / 5 ) . '}' );
	}
}, 21 );

/** Script che servono solo in carrello, checkout e account: fuori da lì non li carichiamo. */
add_action( 'wp_enqueue_scripts', function () {
	if ( is_admin() || ! function_exists( 'is_checkout' ) ) {
		return;
	}
	// Ricerca istantanea di Jetpack: il sito non ha un campo di ricerca, resta comunque la ricerca normale.
	wp_dequeue_script( 'jetpack-instant-search' );
	wp_dequeue_style( 'jetpack-instant-search' );
	if ( is_checkout() || is_cart() || is_account_page() ) {
		return;
	}
	foreach ( array( 'wc-address-autocomplete', 'wc-address-autocomplete-common' ) as $h ) {
		wp_dequeue_script( $h );
	}
	// Mappa dei punti di ritiro di PaccoFacile: serve solo quando si sceglie la spedizione.
	foreach ( wp_scripts()->queue as $h ) {
		$s = wp_scripts()->registered[ $h ] ?? null;
		if ( $s && is_string( $s->src ) && false !== strpos( $s->src, 'paccofacile-for-woocommerce' ) ) {
			wp_dequeue_script( $h );
		}
	}
}, 999 );

// Emoji: i browser di oggi le mostrano da soli, lo script di WordPress non serve.
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_enqueue_scripts', 'wp_enqueue_emoji_styles' );
add_filter( 'emoji_svg_url', '__return_false' );
