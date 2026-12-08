import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  getApplicantTypeOption,
  getBankOption,
  getFabmisrInsuranceOption,
  getFabmisrProgramOption,
  getVehicleTypeOption,
} from '../../data/banks-rates.data';
import { CopyState } from '../../models/loan.models';
import { LoanCalculatorService } from '../../services/loan-calculator.service';
import { formatAmount, formatInteger, formatPercent } from '../../utils/format.utils';

@Component({
  selector: 'app-loan-results-panel',
  templateUrl: './loan-results-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanResultsPanelComponent implements OnDestroy {
  protected readonly store = inject(LoanCalculatorService);

  protected readonly copyState = signal<CopyState>('idle');
  protected readonly formatAmount = formatAmount;
  protected readonly formatInteger = formatInteger;
  protected readonly formatPercent = formatPercent;

  protected readonly bankName = computed<string>(() => getBankOption(this.store.bankId()).name);

  protected readonly vehicleLabel = computed<string>(
    () => getVehicleTypeOption(this.store.vehicleType()).label,
  );

  protected readonly applicantLabel = computed<string>(
    () => getApplicantTypeOption(this.store.applicantType()).label,
  );

  protected readonly fabmisrProgramLabel = computed<string>(
    () => getFabmisrProgramOption(this.store.fabmisrProgram()).label,
  );

  protected readonly fabmisrInsuranceLabel = computed<string>(
    () => getFabmisrInsuranceOption(this.store.fabmisrInsurance()).label,
  );

  protected readonly rateSourceLabel = computed<string>(() => {
    if (this.store.rateOverridden()) {
      return 'معدّل يدوياً';
    }

    if (this.store.tableRate() !== null) {
      switch (this.store.bankId()) {
        case 'ebank':
          return 'جدول E-Bank';
        case 'adib':
          return 'جدول ADIB';
        case 'abe':
          return 'جدول البنك الزراعي';
        case 'fabmisr':
          return 'جدول FABMISR';
        default:
          return 'جدول البنك';
      }
    }

    return 'إدخال يدوي';
  });

  protected readonly blockingMessage = computed<string>(() => {
    if (this.store.carPrice() <= 0) {
      return 'أدخل سعر السيارة لعرض القسط الشهري.';
    }

    if (this.store.rateMissing()) {
      return 'أدخل سعر الفائدة السنوية لعرض القسط الشهري.';
    }

    return '';
  });

  protected readonly copyLabel = computed<string>(() => {
    switch (this.copyState()) {
      case 'copied':
        return 'تم نسخ تفاصيل العرض';
      case 'error':
        return 'تعذّر النسخ — حاول مرة أخرى';
      default:
        return 'نسخ تفاصيل العرض للعميل';
    }
  });

  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  protected async copyQuote(): Promise<void> {
    if (!this.store.ready()) {
      return;
    }

    try {
      await this.writeToClipboard(this.store.buildQuote());
      this.copyState.set('copied');
      this.scheduleReset(2600);
    } catch {
      this.copyState.set('error');
      this.scheduleReset(3200);
    }
  }

  ngOnDestroy(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  private async writeToClipboard(text: string): Promise<void> {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // Permission denied or unsupported: use the off-screen fallback below.
      }
    }

    // Keep the helper element off-screen and tiny so it can never render as a
    // full-screen layer (a known issue on iOS Safari when copying over HTTP).
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.setAttribute('tabindex', '-1');
    textarea.setAttribute('inputmode', 'none');
    textarea.setAttribute('autocomplete', 'off');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.left = '-1000px';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);

    try {
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      if (!copied) {
        throw new Error('Clipboard copy was rejected.');
      }
    } finally {
      textarea.remove();
    }
  }

  private scheduleReset(delay: number): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
    }

    this.resetTimer = setTimeout(() => {
      this.copyState.set('idle');
      this.resetTimer = null;
    }, delay);
  }
}
