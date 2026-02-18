
# Fix All Service Request Wizard Navigation Buttons

## Problem

The Back/Next/Continue buttons across the entire service request wizard are inconsistent and often invisible -- some use default primary color (dark blue that blends into the background), some use random colors (green, amber, purple), and most are missing the `border-t` separator that makes them visually distinct from content above.

## What Changes

Apply a **consistent navigation bar pattern** to ALL 18 step components:

- Nav container: `sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200`
- Next/Continue button: `bg-pse-teal hover:bg-pse-tealDark text-white px-6`
- Back button: `variant="outline" px-6`
- Submit button (ReviewSubmissionStep only): Keep green `bg-green-600` since it's a final action, but add the border-t separator

## Files to Modify (15 files)

These steps need the nav bar updated with border-t separator and teal button styling:

| File | Current Issue |
|------|--------------|
| `GasServiceRequirementsStep.tsx` | No explicit color class on Next button, no border-t |
| `GasMeteringStep.tsx` | No explicit color class, no border-t |
| `ZeroLotLineStep.tsx` | No explicit color class, no border-t |
| `NonResidentialSpacesStep.tsx` | No explicit color class, no border-t |
| `BatteryStorageStep.tsx` | Uses `bg-blue-600`, no border-t |
| `SolarInstallationStep.tsx` | Uses `bg-amber-600`, no border-t |
| `InterconnectionStatusStep.tsx` | Uses `bg-purple-600`, no border-t |
| `EVChargerDetailsStep.tsx` | Uses `bg-green-600`, no border-t |
| `EnhancedMeterConfigurationStep.tsx` | Already teal, but missing border-t |
| `LoadCalculationStep.tsx` | Already teal, but missing border-t |
| `DocumentUploadStep.tsx` | Already teal, but missing border-t |
| `TemporaryPowerStep.tsx` | Already teal, but missing border-t |
| `BillingStep.tsx` | Already teal, but missing border-t |
| `PermitInformationStep.tsx` | Already teal, but missing border-t |
| `InspectionSchedulingStep.tsx` | Already teal, but missing border-t |
| `DigitalSignatureStep.tsx` | Already teal, but missing border-t |
| `ReviewSubmissionStep.tsx` | Submit is green (keep), but missing border-t |
| `FloatingActionBar.tsx` | Already teal, uses fixed positioning (OK) |

### Standard Nav Bar Pattern (applied to all)

```text
<div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
  <Button variant="outline" onClick={onBack} className="px-6">
    <ArrowLeft /> Back
  </Button>
  <Button onClick={onNext} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
    Next <ArrowRight />
  </Button>
</div>
```

This ensures every step has a clearly visible teal button with a gray border separator line above, making it impossible to miss.
