import { Entity } from '@/app/services/entity';
import { AbstractControl, FormGroup } from '@angular/forms';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

/**
 * Base class for form components, providing common form handling methods.
 */
export class CommonFormComponent<T extends Entity> {
  unsubscribe: Subscription[] = [];
  isLoading$: Observable<boolean>;
  isLoadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  /**
   * The main FormGroup instance for the form.
   */
  protected form: FormGroup;

  constructor() {
    this.form = new FormGroup({});
    this.isLoadingSubject = new BehaviorSubject<boolean>(false);
    this.isLoading$ = this.isLoadingSubject.asObservable();
    // this.initForm();
  }

  /**
   * Getter to access form controls.
   */

  get f() { return this.form.controls; }

  get controls() {
    return this.form.controls;
  }

  /**
   * Initializes the form. Subclasses can override to define form structure.
   */
  protected initForm(): void {
    // Default implementation (empty). Subclasses can override if needed.
  }

  /**
   * Resets the form to its initial state.
   */
  resetForm(): void {
    this.form.reset();
  }

  /**
   * Sets values for the form controls.
   * @param values An object containing control names and their values.
   */
  setFormValues(values: Partial<T>): void {
    this.form.patchValue(values);
  }

  /**
   * Adds a control to the form.
   * @param controlName The name of the control.
   * @param control The form control instance.
   */
  addControl(controlName: string, control: AbstractControl): void {
    this.form.addControl(controlName, control);
  }

  /**
   * Checks if the form is valid.
   * @returns True if the form is valid, false otherwise.
   */
  isValid(): boolean {
    return this.form.valid;
  }

  /**
   * Gets the form values.
   * @returns The form values as type T.
   */
  getFormValues(): T {
    return this.form.value as T;
  }

  /**
   * Gets errors for a specific control.
   * @param controlName The name of the control.
   * @returns The errors of the control or null if no errors.
   */
  getControlErrors(controlName: string): any {
    const control = this.form.get(controlName);
    return control?.errors ?? null;
  }

}
