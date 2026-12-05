import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { SKIP_DIRS } from '../../utils/package-json';
import { findLeftoversInTypeScript } from '../../utils/removed-outputs';
import { removeDeadInputsInHtml, removeDeadInputsInTypeScript, SelectorInputRemoval } from '../../utils/removed-inputs';

/**
 * Inputs removed in this version, scoped per-selector: `showTransformOptions`/
 * `hideTransformOptions`/`showTransitionOptions`/`hideTransitionOptions` on Toast/ToastItem had
 * already stopped doing anything once the show/hide animation moved to the shared Motion
 * directive, which does not take transform/transition options through the toast API.
 * `showTransitionOptions`/`hideTransitionOptions` on Message were dead for the same reason: the
 * show/hide animation is driven by `motionOptions`, which has no transition-options equivalent.
 * `showTransitionOptions`/`hideTransitionOptions` on Overlay were stored but never read: its
 * show/hide animation is driven by `motionOptions` too. `autofocus`/`inputId` on ToggleButton were
 * declared but never read: the host element is never focused on load and never gets an `id` from
 * them. `transitionOptions` on Fieldset was dead because its toggle animation is driven by
 * `motionOptions` too. These names are inputs on many other components (e.g. `transitionOptions` on
 * Dialog), so their programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on ScrollTop were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well. `labelPosition`/`min`/`max` on
 * MeterGroupLabel were bound by MeterGroup but never read: the label takes its percentages from the
 * parent MeterGroup. These names are live inputs on MeterGroup and other components, so their
 * programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on Galleria were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 * `transitionOptions` on Accordion was deprecated and never read: its toggle animation is driven by
 * `motionOptions` too. Like on Fieldset, its programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on Popover were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 * `showTransitionOptions`/`hideTransitionOptions` on Image were deprecated and never read: its
 * preview animation is driven by `motionOptions` and `maskMotionOptions`.
 */
const REMOVED_INPUT_GROUPS: readonly SelectorInputRemoval[] = [
    { selector: 'p-toast', names: ['showTransformOptions', 'hideTransformOptions', 'showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-toastItem', names: ['showTransformOptions', 'hideTransformOptions', 'showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-message', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-overlay', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-togglebutton', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-toggleButton', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-toggle-button', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-fieldset', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-scrolltop', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-scrollTop', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-scroll-top', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-meterGroupLabel', names: ['labelPosition', 'min', 'max'], reportLeftovers: false },
    { selector: 'p-metergrouplabel', names: ['labelPosition', 'min', 'max'], reportLeftovers: false },
    { selector: 'p-galleria', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-accordion', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-popover', names: ['showTransitionOptions', 'hideTransitionOptions'] },
    { selector: 'p-image', names: ['showTransitionOptions', 'hideTransitionOptions'] }
];

/**
 * Removes usages of inputs that stopped doing anything before being deleted from
 * @openng/optimus-ui in this version: Toast/ToastItem's showTransformOptions, hideTransformOptions,
 * showTransitionOptions and hideTransitionOptions, dead since the show/hide animation moved to the
 * shared Motion directive (which has no equivalent transform/transition-options input); and
 * Message's showTransitionOptions/hideTransitionOptions, dead for the same reason; Overlay's
 * showTransitionOptions/hideTransitionOptions, stored but never read; ToggleButton's autofocus
 * and inputId, declared but never read; Fieldset's transitionOptions; ScrollTop's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; MeterGroupLabel's
 * labelPosition, min and max, bound but never read; Galleria's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Accordion's
 * transitionOptions, deprecated and never read; Popover's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; and Image's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read.
 *
 * `name="..."`/`[name]="..."`/`bind-name="..."` template bindings on `p-toast`/`p-toastItem`/`p-message`/`p-overlay`/`p-togglebutton`/`p-fieldset`/`p-scrolltop`/`p-meterGroupLabel`/`p-galleria`/`p-accordion`/`p-popover`/`p-image` are removed
 * automatically — safe to delete outright, since the values they passed were already unused.
 * Programmatic reads/writes of the same property name elsewhere (e.g. on a `@ViewChild`-queried
 * instance) are reported for manual review instead of being rewritten automatically.
 */
export default function (): Rule {
    return (tree: Tree, context: SchematicContext) => {
        let filesChanged = 0;
        let attrsRemoved = 0;
        const leftovers: string[] = [];

        tree.visit((path) => {
            if (SKIP_DIRS.test(path)) {
                return;
            }
            if (path.endsWith('.html')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = removeDeadInputsInHtml(original, REMOVED_INPUT_GROUPS);
                if (result.changed) {
                    tree.overwrite(path, result.text);
                    filesChanged++;
                    attrsRemoved += result.removed.length;
                    context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s)`);
                }
            } else if (path.endsWith('.ts') || path.endsWith('.mts')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = removeDeadInputsInTypeScript(path, original, REMOVED_INPUT_GROUPS);
                let text = original;
                if (result.changed) {
                    text = result.text;
                    tree.overwrite(path, text);
                    filesChanged++;
                    attrsRemoved += result.removed.length;
                    context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s) from inline template`);
                }
                const allNames = Array.from(new Set(REMOVED_INPUT_GROUPS.filter((group) => group.reportLeftovers !== false).flatMap((group) => group.names)));
                const lines = findLeftoversInTypeScript(path, text, allNames);
                for (const line of lines) {
                    leftovers.push(`${path}:${line}`);
                }
            }
        });

        if (attrsRemoved > 0) {
            context.logger.info(`Removed ${attrsRemoved} dead input template binding(s) across ${filesChanged} file(s) — they had already stopped doing anything.`);
        } else {
            context.logger.info('No bindings for the removed inputs were found to remove.');
        }

        if (leftovers.length > 0) {
            context.logger.warn(
                `Found ${leftovers.length} reference(s) to the removed showTransformOptions/hideTransformOptions/showTransitionOptions/hideTransitionOptions inputs that need manual review — these had already stopped doing anything and can likely be deleted:`
            );
            for (const leftover of leftovers) {
                context.logger.warn(`  ${leftover}`);
            }
        }

        return tree;
    };
}
