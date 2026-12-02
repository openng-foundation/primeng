import { ChangeDetectionStrategy, Component, DebugElement, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { provideOptimus } from '@openng/optimus-ui/config';
import { Terminal } from './terminal';
import { TerminalService } from './terminalservice';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal [welcomeMessage]="welcomeMessage" [prompt]="prompt" [class]="className" [response]="response" [style]="style"> </p-terminal> `
})
class TestBasicTerminalComponent {
    welcomeMessage: string | undefined = 'Welcome to Optimus Terminal';
    prompt: string | undefined = 'prime$ ';
    className: string | undefined;
    response: string | undefined;
    style: { [key: string]: any } | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal welcomeMessage="System Ready" prompt="system> "> </p-terminal> `
})
class TestStaticPropsTerminalComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal [style]="customStyle" class="custom-terminal"> </p-terminal> `
})
class TestStyledTerminalComponent {
    customStyle = {
        border: '2px solid blue',
        backgroundColor: '#000',
        color: '#fff'
    };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal></p-terminal> `
})
class TestMinimalTerminalComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal welcomeMessage="Interactive Terminal" prompt="cmd> "> </p-terminal> `
})
class TestInteractiveTerminalComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-terminal [welcomeMessage]="message" [prompt]="commandPrompt"> </p-terminal> `
})
class TestDynamicTerminalComponent {
    message = 'Dynamic Welcome';
    commandPrompt = 'dynamic$ ';
}

describe('Terminal', () => {
    let component: TestBasicTerminalComponent;
    let fixture: ComponentFixture<TestBasicTerminalComponent>;
    let terminalElement: DebugElement;
    let terminalInstance: Terminal;
    let terminalService: TerminalService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TestBasicTerminalComponent, TestStaticPropsTerminalComponent, TestStyledTerminalComponent, TestMinimalTerminalComponent, TestInteractiveTerminalComponent, TestDynamicTerminalComponent],
            imports: [Terminal, FormsModule],
            providers: [TerminalService, provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicTerminalComponent);
        component = fixture.componentInstance;
        terminalElement = fixture.debugElement.query(By.directive(Terminal));
        terminalInstance = terminalElement.componentInstance;
        terminalService = TestBed.inject(TerminalService);
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(terminalInstance).toBeTruthy();
        });

        it('should have required dependencies injected', () => {
            expect(terminalInstance.terminalService).toBeTruthy();
            expect(terminalInstance._componentStyle).toBeTruthy();
            expect(terminalInstance).toBeInstanceOf(Terminal);
        });

        it('should have default values', () => {
            const freshFixture = TestBed.createComponent(TestMinimalTerminalComponent);
            freshFixture.detectChanges();

            const freshTerminal = freshFixture.debugElement.query(By.directive(Terminal)).componentInstance;

            expect(freshTerminal.welcomeMessage()).toBeUndefined();
            expect(freshTerminal.prompt()).toBeUndefined();
            expect(freshTerminal.commands()).toEqual([]);
            expect(freshTerminal.command()).toBeUndefined();
            expect(freshTerminal.commandProcessed()).toBeUndefined();
        });

        it('should accept custom values', async () => {
            component.welcomeMessage = 'Custom Welcome';
            component.prompt = 'custom$ ';
            component.style = { color: 'red' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBe('Custom Welcome');
            expect(terminalInstance.prompt()).toBe('custom$ ');
        });

        it('should initialize commands array', () => {
            expect(terminalInstance.commands()).toBeDefined();
            expect(Array.isArray(terminalInstance.commands())).toBe(true);
            expect(terminalInstance.commands().length).toBe(0);
        });

        it('should initialize terminal service subscription', () => {
            expect(terminalInstance.subscription).toBeTruthy();
            expect(terminalInstance.subscription.closed).toBe(false);
        });

        it('should have input reference after view init', () => {
            expect(terminalInstance.inputRef()).toBeTruthy();
            expect(terminalInstance.inputRef().nativeElement.tagName.toLowerCase()).toBe('input');
        });
    });

    describe('Input Properties', () => {
        it('should update welcomeMessage input', async () => {
            component.welcomeMessage = 'Updated Welcome';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.welcomeMessage()).toBe('Updated Welcome');
        });

        it('should update prompt input', async () => {
            component.prompt = 'new> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.prompt()).toBe('new> ');
        });

        it('should handle undefined inputs', async () => {
            component.welcomeMessage = undefined as any;
            component.prompt = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBeUndefined();
            expect(terminalInstance.prompt()).toBeUndefined();
        });

        it('should handle empty string inputs', async () => {
            component.welcomeMessage = '';
            component.prompt = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBe('' as any);
            expect(terminalInstance.prompt()).toBe('' as any);
        });
    });

    describe('Welcome Message Display', () => {
        it('should display welcome message when provided', async () => {
            component.welcomeMessage = 'Test Welcome Message';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const welcomeElement = fixture.debugElement.query(By.css('.p-terminal-welcome-message'));
            expect(welcomeElement.nativeElement.textContent).toBe('Test Welcome Message');
        });

        it('should not display welcome message element when not provided', async () => {
            component.welcomeMessage = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const welcomeElements = fixture.debugElement.queryAll(By.css('div'));
            const hasWelcomeMessage = welcomeElements.some((el) => el.nativeElement.textContent && el.nativeElement.textContent.includes('Welcome'));
            expect(hasWelcomeMessage).toBe(false);
        });

        it('should update welcome message when changed', async () => {
            component.welcomeMessage = 'Initial Message';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.welcomeMessage()).toBe('Initial Message');

            component.welcomeMessage = 'Updated Message';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.welcomeMessage()).toBe('Updated Message');
        });

        it('should handle special characters in welcome message', async () => {
            const specialMessage = 'Welcome! @#$%^&*()_+{}:"<>?[]\\;\',./ 🚀';
            component.welcomeMessage = specialMessage;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBe(specialMessage);
        });
    });

    describe('Prompt Display', () => {
        it('should display prompt in command line', async () => {
            component.prompt = 'test> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const promptElement = fixture.debugElement.query(By.css('.p-terminal-prompt-label'));
            expect(promptElement.nativeElement.textContent).toBe('test> ');
        });

        it('should handle empty prompt', async () => {
            component.prompt = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.prompt()).toBe('' as any);
        });

        it('should handle undefined prompt', async () => {
            component.prompt = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.prompt()).toBeUndefined();
        });

        it('should update prompt when changed', async () => {
            component.prompt = 'initial$ ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.prompt()).toBe('initial$ ');

            component.prompt = 'updated> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(terminalInstance.prompt()).toBe('updated> ');
        });
    });

    describe('Command Handling Tests', () => {
        it('should handle Enter key press', () => {
            vi.spyOn(terminalInstance, 'handleCommand');
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            const inputElement = fixture.debugElement.query(By.css('input'));
            terminalInstance.command.set('test command');

            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            inputElement.nativeElement.dispatchEvent(enterEvent);

            expect(terminalInstance.handleCommand).toHaveBeenCalled();
        });

        it('should add command to commands array on Enter', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('ls -la');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands().length).toBe(1);
            expect(terminalInstance.commands()[0].text).toBe('ls -la');
        });

        it('should render the entered command', async () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('ls -la');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);
            await fixture.whenStable();

            const commandElement = fixture.debugElement.query(By.css('.p-terminal-command-value'));
            expect(commandElement.nativeElement.textContent).toBe('ls -la');
        });

        it('should send command to terminal service', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('pwd');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalService.sendCommand).toHaveBeenCalledWith('pwd');
        });

        it('should clear command input after Enter', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('clear');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.command()).toBe('' as any);
        });

        it('should not process command on other key press', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});
            const initialCommandsLength = terminalInstance.commands().length;

            terminalInstance.command.set('test');
            const escapeEvent = new KeyboardEvent('keydown', { keyCode: 27 }); // Escape key
            terminalInstance.handleCommand(escapeEvent);

            expect(terminalService.sendCommand).not.toHaveBeenCalled();
            expect(terminalInstance.commands().length).toBe(initialCommandsLength);
            expect(terminalInstance.command()).toBe('test'); // Should not be cleared
        });

        it('should handle empty command', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands().length).toBe(1);
            expect(terminalInstance.commands()[0].text).toBe('' as any);
            expect(terminalService.sendCommand).toHaveBeenCalledWith('');
        });

        it('should handle multiple commands', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            // First command
            terminalInstance.command.set('command1');
            let enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            // Second command
            terminalInstance.command.set('command2');
            enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands().length).toBe(2);
            expect(terminalInstance.commands()[0].text).toBe('command1');
            expect(terminalInstance.commands()[1].text).toBe('command2');
            expect(terminalService.sendCommand).toHaveBeenCalledTimes(2);
        });
    });

    describe('Terminal Service Integration', () => {
        it('should subscribe to response handler on initialization', () => {
            expect(terminalInstance.subscription).toBeTruthy();
            expect(terminalInstance.subscription.closed).toBe(false);
        });

        it('should handle response from service', async () => {
            // Add a command first
            terminalInstance.commands.update((commands) => [...commands, { text: 'test command' }]);

            // Send response
            terminalService.sendResponse('Command output');

            // Wait for RxJS subscription to fire (synchronous but needs microtask)
            await Promise.resolve();

            expect(terminalInstance.commands()[0].response).toBe('Command output');
            expect(terminalInstance.commandProcessed()).toBe(true);
        });

        it('should handle multiple responses', async () => {
            // Add commands
            terminalInstance.commands.update((commands) => [...commands, { text: 'command1' }]);
            terminalInstance.commands.update((commands) => [...commands, { text: 'command2' }]);

            // Send first response
            terminalService.sendResponse('Response 1');
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            expect(terminalInstance.commands()[1].response).toBe('Response 1');

            // Add another command and send response
            terminalInstance.commands.update((commands) => [...commands, { text: 'command3' }]);
            terminalService.sendResponse('Response 2');
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            expect(terminalInstance.commands()[2].response).toBe('Response 2');
        });

        it('should set response via response input', () => {
            const mockContainer = {
                scrollTop: 0,
                scrollHeight: 1000
            };
            terminalInstance.container = mockContainer as any;
            terminalInstance.commands.update((commands) => [...commands, { text: 'test' }]);

            component.response = 'Direct response';
            fixture.changeDetectorRef.markForCheck();
            TestBed.tick();

            expect(terminalInstance.commands()[0].response).toBe('Direct response');
            expect(mockContainer.scrollTop).toBe(1000);
        });

        it('should keep the command element when its response arrives', async () => {
            terminalInstance.commands.update((commands) => [...commands, { text: 'test' }]);
            await fixture.whenStable();
            const responseElement = fixture.debugElement.query(By.css('.p-terminal-command-response')).nativeElement;

            terminalService.sendResponse('Command output');
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.css('.p-terminal-command-response')).nativeElement).toBe(responseElement);
            expect(responseElement.textContent).toBe('Command output');
        });

        it('should render the response set via response input', async () => {
            terminalInstance.commands.update((commands) => [...commands, { text: 'test' }]);

            component.response = 'Direct response';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const responseElement = fixture.debugElement.query(By.css('.p-terminal-command-response'));
            expect(responseElement.nativeElement.textContent).toBe('Direct response');
        });

        it('should not set response when value is empty', () => {
            const mockContainer = {
                scrollTop: 0,
                scrollHeight: 1000
            };
            terminalInstance.container = mockContainer as any;
            terminalInstance.commands.update((commands) => [...commands, { text: 'test' }]);
            terminalInstance.commandProcessed.set(false);

            component.response = '';
            fixture.changeDetectorRef.markForCheck();
            TestBed.tick();

            expect(terminalInstance.commands()[0].response).toBeUndefined();
            expect(mockContainer.scrollTop).toBe(0);
        });
    });

    describe('Focus Management', () => {
        it('should have focus method', () => {
            expect(typeof terminalInstance.focus).toBe('function');
        });

        it('should focus input element', () => {
            const inputElement = terminalInstance.inputRef().nativeElement;
            vi.spyOn(inputElement, 'focus').mockImplementation(() => {});

            terminalInstance.focus(inputElement);

            expect(inputElement.focus).toHaveBeenCalled();
        });

        it('should focus on host click', () => {
            vi.spyOn(terminalInstance, 'focus').mockImplementation(() => {});

            terminalElement.nativeElement.click();

            expect(terminalInstance.focus).toHaveBeenCalledWith(terminalInstance.inputRef().nativeElement);
        });

        it('should handle focus when input ref is null', () => {
            const mockElement = document.createElement('input');
            vi.spyOn(mockElement, 'focus').mockImplementation(() => {});

            terminalInstance.focus(mockElement);

            expect(mockElement.focus).toHaveBeenCalled();
        });
    });

    describe('Lifecycle Methods', () => {
        it('should use the host element as container', () => {
            expect(terminalInstance.container).toBe(terminalElement.nativeElement);
        });

        it('should scroll to bottom after command processed', async () => {
            // Mock container and scrolling
            const mockContainer = {
                scrollTop: 0,
                scrollHeight: 1000
            };
            terminalInstance.container = mockContainer as any;
            terminalInstance.commandProcessed.set(true);

            TestBed.tick();

            expect(mockContainer.scrollTop).toBe(1000);
            expect(terminalInstance.commandProcessed()).toBe(false);
        });

        it('should not scroll when command not processed', () => {
            const mockContainer = {
                scrollTop: 0,
                scrollHeight: 1000
            };
            terminalInstance.container = mockContainer as any;
            terminalInstance.commandProcessed.set(false);

            TestBed.tick();

            expect(mockContainer.scrollTop).toBe(0);
        });

        it('should unsubscribe on destroy', () => {
            vi.spyOn(terminalInstance.subscription, 'unsubscribe').mockImplementation(() => {});

            terminalInstance.ngOnDestroy();

            expect(terminalInstance.subscription.unsubscribe).toHaveBeenCalled();
        });

        it('should handle destroy when subscription is null', () => {
            terminalInstance.subscription = null as any;

            expect(() => terminalInstance.ngOnDestroy()).not.toThrow();
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply class to root element', async () => {
            component.className = 'custom-terminal-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const rootElement = fixture.debugElement.query(By.directive(Terminal));
            expect(rootElement.nativeElement.classList.contains('custom-terminal-class')).toBe(true);
        });

        it('should apply custom styles', () => {
            const styleFixture = TestBed.createComponent(TestStyledTerminalComponent);
            const styleComponent = styleFixture.componentInstance;
            styleFixture.detectChanges();

            const element = styleFixture.debugElement.query(By.directive(Terminal)).nativeElement;

            expect(styleComponent.customStyle).toEqual({
                border: '2px solid blue',
                backgroundColor: '#000',
                color: '#fff'
            });

            // Simulate ngStyle behavior
            if (styleComponent.customStyle) {
                Object.keys(styleComponent.customStyle).forEach((key) => {
                    element.style[key] = styleComponent.customStyle[key];
                });
            }

            expect(element.style.border).toBe('2px solid blue');
            // CSS colors are often converted to rgb format in test environment
            expect(element.style.backgroundColor).toMatch(/(#000|rgb\(0, 0, 0\))/);
            expect(element.style.color).toMatch(/(#fff|rgb\(255, 255, 255\))/);
        });

        it('should combine multiple CSS classes correctly', async () => {
            component.className = 'class1 class2';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const rootElement = fixture.debugElement.query(By.directive(Terminal));
            expect(rootElement.nativeElement.classList.contains('class1')).toBe(true);
            expect(rootElement.nativeElement.classList.contains('class2')).toBe(true);
        });

        it('should have input element with correct attributes', () => {
            const inputElement = fixture.debugElement.query(By.css('input'));

            expect(inputElement).toBeTruthy();
            expect(inputElement.nativeElement.type).toBe('text');
            expect(inputElement.nativeElement.getAttribute('autocomplete')).toBe('off');
            expect(inputElement.nativeElement.hasAttribute('autofocus')).toBe(true);
        });

        it('should render command list container', () => {
            // Add some commands
            terminalInstance.commands.set([
                { text: 'ls', response: 'file1.txt file2.txt' },
                { text: 'pwd', response: '/home/user' }
            ]);
            fixture.detectChanges();

            const commandListElements = fixture.debugElement.queryAll(By.css('div'));
            expect(commandListElements.length).toBeGreaterThan(0);
        });
    });

    describe('Command History Display', () => {
        it('should display executed commands', async () => {
            terminalInstance.commands.set([
                { text: 'ls', response: 'file1.txt' },
                { text: 'pwd', response: '/home/user' }
            ]);
            component.prompt = '$ ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify commands are in the component
            expect(terminalInstance.commands().length).toBe(2);
            expect(terminalInstance.commands()[0].text).toBe('ls');
            expect(terminalInstance.commands()[0].response).toBe('file1.txt');
        });

        it('should display command responses', () => {
            terminalInstance.commands.set([{ text: 'echo hello', response: 'hello' }]);
            fixture.detectChanges();

            expect(terminalInstance.commands()[0].response).toBe('hello');
        });

        it('should handle commands without responses', () => {
            terminalInstance.commands.set([{ text: 'command without response' }]);
            fixture.detectChanges();

            expect(terminalInstance.commands()[0].response).toBeUndefined();
        });

        it('should display multiple command responses correctly', () => {
            terminalInstance.commands.set([
                { text: 'echo first', response: 'first output' },
                { text: 'echo second', response: 'second output' },
                { text: 'echo third', response: 'third output' }
            ]);
            fixture.detectChanges();

            expect(terminalInstance.commands()[0].response).toBe('first output');
            expect(terminalInstance.commands()[1].response).toBe('second output');
            expect(terminalInstance.commands()[2].response).toBe('third output');
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined commands', () => {
            terminalInstance.command.set(null as any);
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });

            expect(() => terminalInstance.handleCommand(enterEvent)).not.toThrow();
        });

        it('should handle very long commands', () => {
            const longCommand = 'a'.repeat(10000);
            terminalInstance.command.set(longCommand);
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });

            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands()[0].text).toBe(longCommand);
            expect(terminalService.sendCommand).toHaveBeenCalledWith(longCommand);
        });

        it('should handle special characters in commands', () => {
            const specialCommand = 'echo "Hello @#$%^&*()[]{}|\\:";\'<>?,./`~';
            terminalInstance.command.set(specialCommand);
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });

            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands()[0].text).toBe(specialCommand);
            expect(terminalService.sendCommand).toHaveBeenCalledWith(specialCommand);
        });

        it('should handle rapid command execution', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            for (let i = 0; i < 10; i++) {
                terminalInstance.command.set(`command${i}`);
                const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
                terminalInstance.handleCommand(enterEvent);
            }

            expect(terminalInstance.commands().length).toBe(10);
            expect(terminalService.sendCommand).toHaveBeenCalledTimes(10);
        });

        it('should handle component creation and destruction gracefully', () => {
            expect(() => {
                const tempFixture = TestBed.createComponent(TestBasicTerminalComponent);
                tempFixture.detectChanges();
                const tempInstance = tempFixture.debugElement.query(By.directive(Terminal)).componentInstance;
                expect(tempInstance).toBeTruthy();
                tempInstance.ngOnDestroy();
                tempFixture.destroy();
            }).not.toThrow();
        });

        it('should handle multiple instances independently', async () => {
            const fixture1 = TestBed.createComponent(TestBasicTerminalComponent);
            const fixture2 = TestBed.createComponent(TestBasicTerminalComponent);

            fixture1.componentInstance.welcomeMessage = 'Terminal 1';
            fixture1.componentInstance.prompt = '1> ';
            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();
            fixture1.detectChanges();

            fixture2.componentInstance.welcomeMessage = 'Terminal 2';
            fixture2.componentInstance.prompt = '2> ';
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();
            fixture2.detectChanges();

            const instance1 = fixture1.debugElement.query(By.directive(Terminal)).componentInstance;
            const instance2 = fixture2.debugElement.query(By.directive(Terminal)).componentInstance;

            expect(instance1.welcomeMessage()).toBe('Terminal 1');
            expect(instance1.prompt()).toBe('1> ');
            expect(instance2.welcomeMessage()).toBe('Terminal 2');
            expect(instance2.prompt()).toBe('2> ');
            expect(instance1).not.toBe(instance2);
        });

        it('should handle subscription errors gracefully', () => {
            // Simulate subscription error
            terminalInstance.subscription = null as any;

            expect(() => terminalInstance.ngOnDestroy()).not.toThrow();
        });
    });

    describe('Integration Tests', () => {
        it('should work with static properties', () => {
            const staticFixture = TestBed.createComponent(TestStaticPropsTerminalComponent);
            staticFixture.detectChanges();

            const staticTerminal = staticFixture.debugElement.query(By.directive(Terminal)).componentInstance;

            expect(staticTerminal.welcomeMessage()).toBe('System Ready');
            expect(staticTerminal.prompt()).toBe('system> ');
        });

        it('should work with styled component', () => {
            const styleFixture = TestBed.createComponent(TestStyledTerminalComponent);
            styleFixture.detectChanges();

            const styleTerminal = styleFixture.debugElement.query(By.directive(Terminal)).componentInstance;
            const rootElement = styleFixture.debugElement.query(By.directive(Terminal));

            expect(rootElement.nativeElement.classList.contains('custom-terminal')).toBe(true);
        });

        it('should maintain state across property changes', async () => {
            component.welcomeMessage = 'Initial';
            component.prompt = 'init> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBe('Initial');
            expect(terminalInstance.prompt()).toBe('init> ');

            component.welcomeMessage = 'Updated';
            component.prompt = 'update> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(terminalInstance.welcomeMessage()).toBe('Updated');
            expect(terminalInstance.prompt()).toBe('update> ');
        });

        it('should work with dynamic properties', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicTerminalComponent);
            const dynamicComponent = dynamicFixture.componentInstance;
            dynamicFixture.detectChanges();

            const dynamicTerminal = dynamicFixture.debugElement.query(By.directive(Terminal)).componentInstance;

            expect(dynamicTerminal.welcomeMessage()).toBe('Dynamic Welcome');
            expect(dynamicTerminal.prompt()).toBe('dynamic$ ');

            // Update properties dynamically
            dynamicComponent.message = 'Changed Welcome';
            dynamicComponent.commandPrompt = 'changed> ';
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();
            dynamicFixture.detectChanges();

            expect(dynamicTerminal.welcomeMessage()).toBe('Changed Welcome');
            expect(dynamicTerminal.prompt()).toBe('changed> ');
        });

        it('should handle complete workflow', async () => {
            vi.spyOn(terminalService, 'sendCommand');

            // Set up terminal
            component.welcomeMessage = 'Test Terminal';
            component.prompt = 'test> ';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Execute command
            terminalInstance.command.set('ls -la');
            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(enterEvent);

            expect(terminalInstance.commands().length).toBe(1);
            expect(terminalInstance.commands()[0].text).toBe('ls -la');

            // Simulate response
            terminalService.sendResponse('total 8\ndrwxr-xr-x  2 user user 4096 Jan  1 12:00 .\ndrwxr-xr-x  3 user user 4096 Jan  1 12:00 ..');
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(terminalInstance.commands()[0].response).toBe('total 8\ndrwxr-xr-x  2 user user 4096 Jan  1 12:00 .\ndrwxr-xr-x  3 user user 4096 Jan  1 12:00 ..');
            expect(fixture.debugElement.query(By.css('.p-terminal-command-response')).nativeElement.textContent).toBe('total 8\ndrwxr-xr-x  2 user user 4096 Jan  1 12:00 .\ndrwxr-xr-x  3 user user 4096 Jan  1 12:00 ..');
            expect(terminalInstance.commandProcessed()).toBe(false);
        });
    });

    describe('Public Methods', () => {
        it('should have handleCommand method', () => {
            expect(typeof terminalInstance.handleCommand).toBe('function');
        });

        it('should have focus method', () => {
            expect(typeof terminalInstance.focus).toBe('function');
        });

        it('should call handleCommand programmatically', () => {
            vi.spyOn(terminalService, 'sendCommand').mockImplementation(() => {});

            terminalInstance.command.set('programmatic command');
            const mockEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            terminalInstance.handleCommand(mockEvent);

            expect(terminalService.sendCommand).toHaveBeenCalledWith('programmatic command');
            expect(terminalInstance.commands().length).toBe(1);
        });

        it('should call focus method programmatically', () => {
            const mockElement = document.createElement('input');
            vi.spyOn(mockElement, 'focus').mockImplementation(() => {});

            terminalInstance.focus(mockElement);

            expect(mockElement.focus).toHaveBeenCalled();
        });

        it('should scroll after a render programmatically', () => {
            const mockContainer = {
                scrollTop: 0,
                scrollHeight: 500
            };
            terminalInstance.container = mockContainer as any;
            terminalInstance.commandProcessed.set(true);

            expect(() => TestBed.tick()).not.toThrow();
            expect(mockContainer.scrollTop).toBe(500);
            expect(terminalInstance.commandProcessed()).toBe(false);
        });

        it('should handle response input programmatically', () => {
            terminalInstance.commands.update((commands) => [...commands, { text: 'test' }]);

            component.response = 'Test Response';
            fixture.changeDetectorRef.markForCheck();
            TestBed.tick();

            expect(terminalInstance.commands()[0].response).toBe('Test Response');
        });
    });

    describe('PT (PassThrough) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase1Component {
                pt = {
                    host: 'HOST_CLASS',
                    root: 'ROOT_CLASS',
                    welcomeMessage: 'WELCOME_CLASS',
                    commandList: 'COMMANDLIST_CLASS',
                    command: 'COMMAND_CLASS',
                    promptLabel: 'PROMPTLABEL_CLASS',
                    commandValue: 'COMMANDVALUE_CLASS',
                    commandResponse: 'COMMANDRESPONSE_CLASS',
                    prompt: 'PROMPT_CLASS',
                    promptValue: 'PROMPTVALUE_CLASS'
                };
            }

            it('should apply simple string classes to all PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase1Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase1Component);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('HOST_CLASS')).toBe(true);
                expect(hostElement.classList.contains('ROOT_CLASS')).toBe(true);

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    expect(welcomeMessage.nativeElement.classList.contains('WELCOME_CLASS')).toBe(true);
                }

                const commandList = testFixture.debugElement.query(By.css('[data-pc-section="commandList"]'));
                if (commandList) {
                    expect(commandList.nativeElement.classList.contains('COMMANDLIST_CLASS')).toBe(true);
                }

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    expect(prompt.nativeElement.classList.contains('PROMPT_CLASS')).toBe(true);
                }

                const promptValue = testFixture.debugElement.query(By.css('[data-pc-section="promptValue"]'));
                if (promptValue) {
                    expect(promptValue.nativeElement.classList.contains('PROMPTVALUE_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, data attributes and aria-label', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase2Component {
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    },
                    welcomeMessage: {
                        class: 'WELCOME_OBJECT_CLASS',
                        style: { color: 'blue' },
                        'data-p-welcome': true
                    },
                    prompt: {
                        class: 'PROMPT_OBJECT_CLASS',
                        style: { padding: '10px' }
                    }
                };
            }

            it('should apply object properties (class, style, data attributes) to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase2Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase2Component);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(hostElement.style.backgroundColor).toBe('red');
                expect(hostElement.getAttribute('data-p-test')).toBe('true');
                expect(hostElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    expect(welcomeMessage.nativeElement.classList.contains('WELCOME_OBJECT_CLASS')).toBe(true);
                    expect(welcomeMessage.nativeElement.style.color).toBe('blue');
                    expect(welcomeMessage.nativeElement.getAttribute('data-p-welcome')).toBe('true');
                }

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    expect(prompt.nativeElement.classList.contains('PROMPT_OBJECT_CLASS')).toBe(true);
                    expect(prompt.nativeElement.style.padding).toBe('10px');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase3Component {
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    welcomeMessage: 'WELCOME_STRING_CLASS',
                    prompt: {
                        class: 'PROMPT_MIXED_CLASS'
                    },
                    promptValue: 'PROMPTVALUE_STRING_CLASS'
                };
            }

            it('should apply mixed object and string values correctly', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase3Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase3Component);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    expect(welcomeMessage.nativeElement.classList.contains('WELCOME_STRING_CLASS')).toBe(true);
                }

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    expect(prompt.nativeElement.classList.contains('PROMPT_MIXED_CLASS')).toBe(true);
                }

                const promptValue = testFixture.debugElement.query(By.css('[data-pc-section="promptValue"]'));
                if (promptValue) {
                    expect(promptValue.nativeElement.classList.contains('PROMPTVALUE_STRING_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" [welcomeMessage]="welcomeMsg" [prompt]="promptText"></p-terminal>`
            })
            class TestPTCase4Component {
                welcomeMsg = 'Instance Welcome';
                promptText = 'cmd> ';
                pt = {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.welcomeMessage() ? 'HAS-WELCOME' : 'NO-WELCOME'
                        };
                    },
                    welcomeMessage: ({ instance }: any) => {
                        return {
                            style: {
                                'background-color': instance?.welcomeMessage() ? 'yellow' : 'transparent'
                            }
                        };
                    },
                    prompt: ({ instance }: any) => {
                        return {
                            class: instance?.prompt() ? 'HAS_PROMPT_CLASS' : 'NO_PROMPT_CLASS'
                        };
                    }
                };
            }

            it('should use instance variables in PT functions', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase4Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('HAS-WELCOME')).toBe(true);

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    expect(welcomeMessage.nativeElement.style.backgroundColor).toBe('yellow');
                }

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    expect(prompt.nativeElement.classList.contains('HAS_PROMPT_CLASS')).toBe(true);
                }
            });

            it('should reflect missing instance variables in PT functions', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase4Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.componentInstance.welcomeMsg = undefined as any;
                testFixture.componentInstance.promptText = undefined as any;
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('NO-WELCOME')).toBe(true);

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                expect(prompt.nativeElement.classList.contains('NO_PROMPT_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase5Component {
                clickedSection: string = '';
                pt = {
                    welcomeMessage: {
                        onclick: () => {
                            this.clickedSection = 'welcomeMessage';
                        }
                    },
                    prompt: {
                        onclick: () => {
                            this.clickedSection = 'prompt';
                        }
                    }
                };
            }

            it('should bind click events through PT', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase5Component],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase5Component);
                const component = testFixture.componentInstance;
                testFixture.detectChanges();

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    welcomeMessage.nativeElement.click();
                    expect(component.clickedSection).toBe('welcomeMessage');
                }

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    prompt.nativeElement.click();
                    expect(component.clickedSection).toBe('prompt');
                }
            });
        });

        describe('Case 6: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="{ root: 'INLINE_ROOT_CLASS', welcomeMessage: 'INLINE_WELCOME_CLASS' }" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase6InlineComponent {}

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="{ root: { class: 'INLINE_ROOT_OBJECT_CLASS' }, prompt: { class: 'INLINE_PROMPT_CLASS' } }" prompt="$ "></p-terminal>`
            })
            class TestPTCase6InlineObjectComponent {}

            it('should apply inline PT string classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineComponent],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineComponent);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('INLINE_ROOT_CLASS')).toBe(true);

                const welcomeMessage = testFixture.debugElement.query(By.css('[data-pc-section="welcomeMessage"]'));
                if (welcomeMessage) {
                    expect(welcomeMessage.nativeElement.classList.contains('INLINE_WELCOME_CLASS')).toBe(true);
                }
            });

            it('should apply inline PT object classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineObjectComponent],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineObjectComponent);
                testFixture.detectChanges();

                const hostElement = testFixture.debugElement.query(By.directive(Terminal)).nativeElement;
                expect(hostElement.classList.contains('INLINE_ROOT_OBJECT_CLASS')).toBe(true);

                const prompt = testFixture.debugElement.query(By.css('[data-pc-section="prompt"]'));
                if (prompt) {
                    expect(prompt.nativeElement.classList.contains('INLINE_PROMPT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 7: Test from OptimusConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-terminal welcomeMessage="Terminal 1" prompt="1$ "></p-terminal>
                    <p-terminal welcomeMessage="Terminal 2" prompt="2$ "></p-terminal>
                `
            })
            class TestPTCase7GlobalComponent {}

            it('should apply global PT configuration from OptimusConfig to multiple instances', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase7GlobalComponent],
                    imports: [Terminal, FormsModule],
                    providers: [
                        TerminalService,
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                terminal: {
                                    host: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL' },
                                    root: { class: 'GLOBAL_ROOT_CLASS' },
                                    welcomeMessage: { class: 'GLOBAL_WELCOME_CLASS' }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase7GlobalComponent);
                testFixture.detectChanges();

                const terminals = testFixture.debugElement.queryAll(By.directive(Terminal));
                expect(terminals.length).toBe(2);

                terminals.forEach((terminalDebug) => {
                    const hostElement = terminalDebug.nativeElement;
                    expect(hostElement.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');
                    expect(hostElement.classList.contains('GLOBAL_ROOT_CLASS')).toBe(true);

                    const welcomeMessage = terminalDebug.query(By.css('[data-pc-section="welcomeMessage"]'));
                    if (welcomeMessage) {
                        expect(welcomeMessage.nativeElement.classList.contains('GLOBAL_WELCOME_CLASS')).toBe(true);
                    }
                });
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-terminal [pt]="pt" welcomeMessage="Welcome" prompt="$ "></p-terminal>`
            })
            class TestPTCase8HooksComponent {
                afterViewInitCalled = false;
                afterViewCheckedCalled = false;
                onDestroyCalled = false;

                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onAfterViewInit: () => {
                            this.afterViewInitCalled = true;
                        },
                        onAfterViewChecked: () => {
                            this.afterViewCheckedCalled = true;
                        },
                        onDestroy: () => {
                            this.onDestroyCalled = true;
                        }
                    }
                };
            }

            it('should call PT hooks on Angular lifecycle events', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase8HooksComponent],
                    imports: [Terminal, FormsModule],
                    providers: [TerminalService, provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase8HooksComponent);
                const component = testFixture.componentInstance;

                testFixture.detectChanges();

                expect(component.afterViewInitCalled).toBe(true);
                expect(component.afterViewCheckedCalled).toBe(true);

                testFixture.destroy();
                expect(component.onDestroyCalled).toBe(true);
            });
        });
    });
});
