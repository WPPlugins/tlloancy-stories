<?php
/**
 * Story post type, story groups and expiry meta.
 *
 * @package Tlloancy_Stories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TLST_Post_Type {

	const POST_TYPE   = 'tlloancy_story';
	const TAXONOMY    = 'tlloancy_story_group';
	const SLIDE_BLOCK = 'tlloancy-stories/slide';

	const META_LIFETIME   = '_tlst_lifetime';
	const META_EXPIRES_AT = '_tlst_expires_at';
	const META_EXPIRES    = '_tlst_expires';

	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'after_setup_theme', array( __CLASS__, 'thumbnails' ), 20 );
		add_filter( 'allowed_block_types_all', array( __CLASS__, 'allowed_blocks' ), 10, 2 );

		add_action( 'save_post_' . self::POST_TYPE, array( __CLASS__, 'refresh_expiry' ), 20 );
		add_action( 'rest_after_insert_' . self::POST_TYPE, array( __CLASS__, 'refresh_expiry_rest' ) );
		add_action( 'added_post_meta', array( __CLASS__, 'meta_changed' ), 10, 3 );
		add_action( 'updated_post_meta', array( __CLASS__, 'meta_changed' ), 10, 3 );
		add_action( 'deleted_post_meta', array( __CLASS__, 'meta_changed' ), 10, 3 );
	}

	public static function register() {
		register_post_type(
			self::POST_TYPE,
			array(
				'labels'          => array(
					'name'                  => __( 'Stories', 'tlloancy-stories' ),
					'singular_name'         => __( 'Story', 'tlloancy-stories' ),
					'menu_name'             => __( 'Stories', 'tlloancy-stories' ),
					'add_new'               => __( 'Add story', 'tlloancy-stories' ),
					'add_new_item'          => __( 'Add story', 'tlloancy-stories' ),
					'edit_item'             => __( 'Edit story', 'tlloancy-stories' ),
					'new_item'              => __( 'New story', 'tlloancy-stories' ),
					'search_items'          => __( 'Search stories', 'tlloancy-stories' ),
					'not_found'             => __( 'No stories yet.', 'tlloancy-stories' ),
					'not_found_in_trash'    => __( 'No stories in the trash.', 'tlloancy-stories' ),
					'all_items'             => __( 'All stories', 'tlloancy-stories' ),
					'featured_image'        => __( 'Bubble image', 'tlloancy-stories' ),
					'set_featured_image'    => __( 'Set bubble image', 'tlloancy-stories' ),
					'remove_featured_image' => __( 'Remove bubble image', 'tlloancy-stories' ),
					'use_featured_image'    => __( 'Use as bubble image', 'tlloancy-stories' ),
					'item_published'        => __( 'Story published.', 'tlloancy-stories' ),
					'item_scheduled'        => __( 'Story scheduled.', 'tlloancy-stories' ),
					'item_updated'          => __( 'Story updated.', 'tlloancy-stories' ),
					'item_reverted_to_draft' => __( 'Story reverted to draft.', 'tlloancy-stories' ),
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => true,
				'show_in_rest'    => true,
				'rest_base'       => 'tlloancy-stories',
				'menu_position'   => 21,
				'menu_icon'       => 'dashicons-format-gallery',
				'capability_type' => 'post',
				'map_meta_cap'    => true,
				'hierarchical'    => false,
				'has_archive'     => false,
				'rewrite'         => false,
				'query_var'       => false,
				'supports'        => array( 'title', 'editor', 'thumbnail', 'page-attributes', 'revisions', 'custom-fields' ),
				'template'        => array( array( self::SLIDE_BLOCK ) ),
			)
		);

		register_taxonomy(
			self::TAXONOMY,
			self::POST_TYPE,
			array(
				'labels'            => array(
					'name'          => __( 'Story groups', 'tlloancy-stories' ),
					'singular_name' => __( 'Story group', 'tlloancy-stories' ),
					'menu_name'     => __( 'Groups', 'tlloancy-stories' ),
					'all_items'     => __( 'All groups', 'tlloancy-stories' ),
					'edit_item'     => __( 'Edit group', 'tlloancy-stories' ),
					'add_new_item'  => __( 'Add group', 'tlloancy-stories' ),
					'new_item_name' => __( 'New group name', 'tlloancy-stories' ),
					'search_items'  => __( 'Search groups', 'tlloancy-stories' ),
					'not_found'     => __( 'No groups yet.', 'tlloancy-stories' ),
				),
				'public'            => false,
				'show_ui'           => true,
				'show_in_rest'      => true,
				'rest_base'         => 'tlloancy-story-groups',
				'hierarchical'      => true,
				'show_admin_column' => true,
				'rewrite'           => false,
				'query_var'         => false,
			)
		);

		$meta = array(
			'type'              => 'integer',
			'single'            => true,
			'default'           => 0,
			'show_in_rest'      => true,
			'sanitize_callback' => 'absint',
			'auth_callback'     => array( __CLASS__, 'can_edit_meta' ),
		);
		register_post_meta( self::POST_TYPE, self::META_LIFETIME, $meta );
		register_post_meta( self::POST_TYPE, self::META_EXPIRES_AT, $meta );
		register_post_meta(
			self::POST_TYPE,
			self::META_EXPIRES,
			array(
				'type'              => 'integer',
				'single'            => true,
				'default'           => 0,
				'show_in_rest'      => false,
				'sanitize_callback' => 'absint',
				'auth_callback'     => '__return_false',
			)
		);
	}

	/**
	 * Let stories use a bubble image when the theme limits featured images to some post types.
	 */
	public static function thumbnails() {
		if ( current_theme_supports( 'post-thumbnails', self::POST_TYPE ) ) {
			return;
		}

		$support = get_theme_support( 'post-thumbnails' );
		$types   = array();
		if ( is_array( $support ) && isset( $support[0] ) && is_array( $support[0] ) ) {
			$types = $support[0];
		}

		$types[] = self::POST_TYPE;
		$types   = array_values( array_unique( $types ) );

		// Replace the list in one step so the theme's post types stay registered.
		remove_theme_support( 'post-thumbnails' );
		add_theme_support( 'post-thumbnails', $types );
	}

	/**
	 * @param bool   $allowed  Allowed.
	 * @param string $meta_key Meta key.
	 * @param int    $post_id  Post ID.
	 * @return bool
	 */
	public static function can_edit_meta( $allowed, $meta_key, $post_id ) {
		return current_user_can( 'edit_post', (int) $post_id );
	}

	/**
	 * A story only holds slide blocks.
	 *
	 * @param bool|string[]           $allowed Allowed block types.
	 * @param WP_Block_Editor_Context $context Editor context.
	 * @return bool|string[]
	 */
	public static function allowed_blocks( $allowed, $context ) {
		if ( isset( $context->post ) && $context->post instanceof WP_Post && self::POST_TYPE === $context->post->post_type ) {
			return array( self::SLIDE_BLOCK );
		}
		return $allowed;
	}

	/**
	 * Expiry timestamp (UTC) of a story, or 0 when it never expires.
	 *
	 * A lifetime counts from the publish date, so a draft set to 24 hours still lasts 24 hours once published.
	 *
	 * @param WP_Post $post Story.
	 * @return int
	 */
	public static function compute_expiry( $post ) {
		$lifetime = (int) get_post_meta( $post->ID, self::META_LIFETIME, true );
		if ( $lifetime > 0 ) {
			$start = ( '0000-00-00 00:00:00' !== $post->post_date_gmt ) ? strtotime( $post->post_date_gmt . ' UTC' ) : time();
			return (int) $start + $lifetime;
		}
		return (int) get_post_meta( $post->ID, self::META_EXPIRES_AT, true );
	}

	/**
	 * @param int $post_id Post ID.
	 */
	public static function refresh_expiry( $post_id ) {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		$post = get_post( $post_id );
		if ( ! $post || self::POST_TYPE !== $post->post_type ) {
			return;
		}
		update_post_meta( $post_id, self::META_EXPIRES, self::compute_expiry( $post ) );
	}

	/**
	 * The block editor saves meta after the post itself.
	 *
	 * @param WP_Post $post Story.
	 */
	public static function refresh_expiry_rest( $post ) {
		self::refresh_expiry( $post->ID );
	}

	/**
	 * @param int|int[] $meta_ids  Meta IDs.
	 * @param int       $object_id Post ID.
	 * @param string    $meta_key  Meta key.
	 */
	public static function meta_changed( $meta_ids, $object_id, $meta_key ) {
		if ( self::META_LIFETIME === $meta_key || self::META_EXPIRES_AT === $meta_key ) {
			self::refresh_expiry( (int) $object_id );
		}
	}

	/**
	 * @param int $post_id Post ID.
	 * @return bool
	 */
	public static function is_expired( $post_id ) {
		$expires = (int) get_post_meta( $post_id, self::META_EXPIRES, true );
		return $expires > 0 && $expires <= time();
	}
}
