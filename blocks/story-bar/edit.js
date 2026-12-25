(function (wp) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var useSelect = wp.data.useSelect;
	var ServerSideRender = wp.serverSideRender;

	var NAME = 'tlloancy-stories/story-bar';
	var TAXONOMY = 'tlloancy_story_group';

	function decode(text) {
		var area = document.createElement('textarea');
		area.innerHTML = text || '';
		return area.value;
	}

	function newStoryUrl() {
		return new URL('post-new.php?post_type=tlloancy_story', window.location.href).href;
	}

	function Empty() {
		return el(
			c.Placeholder,
			{
				icon: 'format-gallery',
				label: __('Story bar', 'tlloancy-stories'),
				instructions: __('No story to show yet. Publish a story with at least one slide, or pick another group.', 'tlloancy-stories')
			},
			el(c.Button, { variant: 'secondary', href: newStoryUrl() }, __('Add story', 'tlloancy-stories'))
		);
	}

	function Edit(props) {
		var a = props.attributes;
		var set = props.setAttributes;

		var groups = useSelect(function (select) {
			return select('core').getEntityRecords('taxonomy', TAXONOMY, { per_page: 100, context: 'view' });
		}, []);

		var groupOptions = [{ label: __('All stories', 'tlloancy-stories'), value: '' }].concat(
			(groups || []).map(function (term) {
				return { label: decode(term.name), value: term.slug };
			})
		);

		var settings = el(
			c.PanelBody,
			{ title: __('Stories', 'tlloancy-stories') },
			el(c.SelectControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: __('Group', 'tlloancy-stories'),
				help: __('Groups let each page show its own stories. Manage them under Stories → Groups.', 'tlloancy-stories'),
				value: a.group,
				options: groupOptions,
				onChange: function (value) {
					set({ group: value });
				}
			}),
			el(c.RangeControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: __('Maximum number of stories', 'tlloancy-stories'),
				min: 1,
				max: 50,
				value: a.limit,
				onChange: function (value) {
					set({ limit: value || 12 });
				}
			})
		);

		var look = el(
			c.PanelBody,
			{ title: __('Appearance', 'tlloancy-stories') },
			el(c.SelectControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: __('Style', 'tlloancy-stories'),
				value: a.layout,
				options: [
					{ label: __('Round bubbles', 'tlloancy-stories'), value: 'circles' },
					{ label: __('Portrait cards', 'tlloancy-stories'), value: 'cards' }
				],
				onChange: function (value) {
					set({ layout: value });
				}
			}),
			el(c.RangeControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: a.layout === 'cards' ? __('Card size', 'tlloancy-stories') : __('Bubble size', 'tlloancy-stories'),
				min: 48,
				max: 128,
				value: a.size,
				onChange: function (value) {
					set({ size: value || 72 });
				}
			}),
			el(c.ToggleControl, {
				__nextHasNoMarginBottom: true,
				label: __('Show titles', 'tlloancy-stories'),
				checked: !!a.showTitle,
				onChange: function (value) {
					set({ showTitle: value });
				}
			})
		);

		var ring = el(be.PanelColorSettings, {
			title: __('Ring', 'tlloancy-stories'),
			initialOpen: false,
			colorSettings: [
				{
					label: __('Ring around unseen stories', 'tlloancy-stories'),
					value: a.ringColor || undefined,
					onChange: function (value) {
						set({ ringColor: value || '' });
					}
				}
			]
		});

		return el(
			Fragment,
			null,
			el(
				be.BlockControls,
				{ group: 'block' },
				el(be.JustifyContentControl, {
					allowedControls: ['left', 'center'],
					value: a.justify,
					onChange: function (value) {
						set({ justify: value === 'center' ? 'center' : 'left' });
					}
				})
			),
			el(be.InspectorControls, null, settings, look, ring),
			el(
				'div',
				be.useBlockProps(),
				el(ServerSideRender, {
					block: NAME,
					attributes: a,
					skipBlockSupportAttributes: true,
					EmptyResponsePlaceholder: Empty
				})
			)
		);
	}

	wp.blocks.registerBlockType(NAME, { edit: Edit });
})(window.wp);
