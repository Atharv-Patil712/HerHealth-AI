import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Upload, X, AlertTriangle, Info, CheckCircle, Loader2, FileImage } from "lucide-react";
import { api } from "../lib/api";

const MAX_SIZE_MB = 5; // limit AFTER client-side compression
const MAX_RAW_SIZE_MB = 25; // sanity cap before compression
const MAX_DIMENSION = 1600;
// Android camera/gallery sometimes reports an empty MIME type for JPEG photos,
// so we also check the file extension as a fallback.
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;
const HEIC_PATTERN = /\.(heic|heif)$/i;

type Tier = "Low" | "Moderate" | "High";

const TIER_COLORS: Record<Tier, string> = {
  Low: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Moderate: "bg-amber-50 text-amber-800 border-amber-200",
  High: "bg-rose-50 text-rose-800 border-rose-200",
};

interface UploadState {
  file: File | null;
  preview: string | null; // null with a file set = no preview available (e.g. HEIC)
  error: string | null;
}

function emptyUpload(): UploadState {
  return { file: null, preview: null, error: null };
}

interface ScreeningResult {
  model: string;
  roi_detected: boolean;
  roi_label: string;
  roi_confidence: number;
  roi_box_xyxy: number[];
  anemia_probability: number;
  estimated_hemoglobin_g_dl: number;
  is_anemic_flag: boolean;
  heads_agree: boolean;
  risk_tier: Tier;
  disclaimer: string;
}

interface NailScreeningResult {
  nail_model: string;
  nail_anemia_probability: number;
  nail_is_anemic: boolean;
  risk_tier: Tier;
  record_id: number;
}

// null = that request failed; the other result is still shown.
interface ScreeningResults {
  eyelid: ScreeningResult | null;
  nail: NailScreeningResult | null;
}

function isHeic(file: File) {
  return /image\/hei[cf]/i.test(file.type) || HEIC_PATTERN.test(file.name);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Downscale large photos to JPEG. HEIC can't be decoded by most browsers, so it passes through. */
async function compressImage(file: File): Promise<File> {
  if (isHeic(file)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= MAX_SIZE_MB * 1024 * 1024) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // fall back to the original; size check below still applies
  }
}

export default function AnemiaScreening() {
  const { t } = useTranslation();
  const [consented, setConsented] = useState(false);
  const [eyelid, setEyelid] = useState<UploadState>(emptyUpload());
  const [nail, setNail] = useState<UploadState>(emptyUpload());
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<ScreeningResults | null>(null);

  const eyelidRef = useRef<HTMLInputElement>(null);
  const nailRef = useRef<HTMLInputElement>(null);

  async function handleFile(
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (s: UploadState) => void
  ) {
    const input = e.target;
    const original = input.files?.[0];
    // Reset so selecting the same file again (after remove / error) still fires onChange.
    input.value = "";
    if (!original) return;

    const typeOk = ALLOWED_TYPES.includes(original.type) || ALLOWED_EXTENSIONS.test(original.name);
    if (!typeOk) {
      setter({
        file: null,
        preview: null,
        error: t("forms.upload.type_limit", { types: "JPEG, PNG, WebP, HEIC" }),
      });
      return;
    }
    if (original.size > MAX_RAW_SIZE_MB * 1024 * 1024) {
      setter({
        file: null,
        preview: null,
        error: t("forms.upload.size_limit", { max_size: MAX_RAW_SIZE_MB }),
      });
      return;
    }

    const file = await compressImage(original);
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setter({
        file: null,
        preview: null,
        error: t("forms.upload.size_limit", { max_size: MAX_SIZE_MB }),
      });
      return;
    }

    try {
      // HEIC can't render in most browsers: no preview, UploadZone shows a filename placeholder.
      const preview = isHeic(file) ? null : await readAsDataUrl(file);
      setter({ file, preview, error: null });
    } catch {
      setter({ file: null, preview: null, error: t("forms.upload.read_failed", { defaultValue: "Could not read this file. Please try another photo." }) });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);

    if (!eyelid.file) {
      setApiError(t("screening.missing_eyelid"));
      return;
    }
    if (!nail.file) {
      setApiError(t("screening.missing_nail"));
      return;
    }

    setLoading(true);
    try {
      const eyelidForm = new FormData();
      eyelidForm.append("file", eyelid.file);
      const nailForm = new FormData();
      nailForm.append("file", nail.file);

      // Run in parallel; one failure must not discard the other result.
      const [eyelidRes, nailRes] = await Promise.allSettled([
        api.postForm<ScreeningResult>("/api/screenings/analyze", eyelidForm),
        api.postForm<NailScreeningResult>("/api/screenings/analyze-nail", nailForm),
      ]);

      if (eyelidRes.status === "rejected" && nailRes.status === "rejected") {
        console.error("Screening failed", eyelidRes.reason, nailRes.reason);
        // Stay on the form so the user can retry without re-selecting photos.
        setApiError(
          t("screening.service_error", {
            defaultValue:
              "Unable to reach the screening service. Please check your connection and try again.",
          })
        );
        return;
      }

      if (eyelidRes.status === "rejected") console.error("Eyelid analysis failed", eyelidRes.reason);
      if (nailRes.status === "rejected") console.error("Nail analysis failed", nailRes.reason);

      setResult({
        eyelid: eyelidRes.status === "fulfilled" ? eyelidRes.value : null,
        nail: nailRes.status === "fulfilled" ? nailRes.value : null,
      });
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const { eyelid: eyelidResult, nail: nailResult } = result;
    const roiMissing = eyelidResult ? !eyelidResult.roi_detected : false;
    const headsDisagree = eyelidResult ? eyelidResult.roi_detected && !eyelidResult.heads_agree : false;

    return (
      <div className="page-container py-12 max-w-lg">
        <div className="bg-white rounded-xl border border-border shadow-soft p-8">
          <div className="text-center mb-6">
            <CheckCircle size={40} className="mx-auto text-sage mb-3" />
            <h2 className="font-serif text-section text-ink">
              {t("screening.result_title", { defaultValue: "Screening Assessment" })}
            </h2>
          </div>

          <div className="space-y-4 mb-6">
            {/* ---------- Eyelid ---------- */}
            {!eyelidResult && (
              <ErrorBox>
                {t("screening.eyelid_failed", {
                  defaultValue:
                    "The inner eyelid analysis failed. Please start over and try again.",
                })}
              </ErrorBox>
            )}

            {eyelidResult && roiMissing && (
              <ErrorBox>
                {t("screening.roi_missing", {
                  defaultValue:
                    "We could not clearly locate the inner eyelid in your photo, so no result is shown. Please retake it in bright, even light, or get a clinical CBC blood test.",
                })}
              </ErrorBox>
            )}

            {eyelidResult && !roiMissing && (
              <>
                <div className="flex items-center justify-between p-4 rounded-lg bg-blush border border-border">
                  <span className="text-sm font-medium text-ink">
                    {t("screening.eyelid_tier", { defaultValue: "Inner eyelid risk tier" })}
                  </span>
                  {headsDisagree ? (
                    <span className="text-xs px-3 py-1 font-semibold rounded-full border bg-gray-50 text-gray-700 border-gray-200">
                      {t("screening.inconclusive", { defaultValue: "Inconclusive" })}
                    </span>
                  ) : (
                    <span
                      className={`text-xs px-3 py-1 font-semibold rounded-full border ${
                        TIER_COLORS[eyelidResult.risk_tier] ?? "bg-pink/10 text-deep border-pink/30"
                      }`}
                    >
                      {eyelidResult.risk_tier} Risk
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-lg bg-blush border border-border text-center">
                    <span className="text-xs text-ink/60 block mb-1">
                      {t("screening.est_hb", { defaultValue: "Approx. hemoglobin (rough estimate)" })}
                    </span>
                    <span className="text-xl font-bold text-ink">
                      ~{(Math.round(eyelidResult.estimated_hemoglobin_g_dl * 2) / 2).toFixed(1)}{" "}
                      <span className="text-xs font-normal text-ink/60">g/dL</span>
                    </span>
                  </div>

                  <div className="p-4 rounded-lg bg-blush border border-border text-center">
                    <span className="text-xs text-ink/60 block mb-1">
                      {t("screening.eyelid_prob", { defaultValue: "Inner eyelid anemia probability" })}
                    </span>
                    <span className="text-xl font-bold text-ink">
                      {(eyelidResult.anemia_probability * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {headsDisagree && (
                  <WarnBox>
                    {t("screening.heads_disagree", {
                      defaultValue:
                        "The probability model and hemoglobin estimator disagree, so no risk tier is given. Please retake the photo or get a clinical CBC blood test.",
                    })}
                  </WarnBox>
                )}
              </>
            )}

            {/* ---------- Nail (experimental, deliberately not styled as a risk tier) ---------- */}
            {!nailResult ? (
              <ErrorBox>
                {t("screening.nail_failed", {
                  defaultValue: "The fingernail analysis failed. Only the eyelid result is available.",
                })}
              </ErrorBox>
            ) : (
              <div className="p-4 rounded-lg bg-blush border border-dashed border-border">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-sm font-medium text-ink">
                    {t("screening.nail_title", { defaultValue: "Fingernail model" })}
                  </span>
                  <span className="text-xs px-3 py-1 font-semibold rounded-full border bg-gray-50 text-gray-700 border-gray-200">
                    {t("screening.experimental", { defaultValue: "Experimental" })}
                  </span>
                </div>
                <p className="text-sm text-ink">
                  {t("screening.nail_prob", { defaultValue: "Anemia probability" })}:{" "}
                  {(nailResult.nail_anemia_probability * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-ink/60 mt-2">{t("screening.nail_validation_notice")}</p>
              </div>
            )}

            {eyelidResult && (
              <div className="p-3.5 rounded-lg bg-blush/60 border border-border text-xs text-ink/70 leading-relaxed">
                <p className="font-medium text-ink mb-1">
                  {t("screening.important_notice", { defaultValue: "Important Notice" })}
                </p>
                <p>{eyelidResult.disclaimer}</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setResult(null);
              setEyelid(emptyUpload());
              setNail(emptyUpload());
              setConsented(false);
              setApiError(null);
            }}
            className="w-full py-2.5 bg-deep text-white text-sm font-medium rounded-lg hover:bg-pink transition-colors"
          >
            {t("screening.start_over", { defaultValue: "Start over" })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-display-md font-serif text-ink">{t("screening.title")}</h1>
        <p className="text-ink/60 mt-2">{t("screening.subtitle")}</p>
      </div>

      {/* Prototype notice */}
      <div className="bg-cream border border-deep/20 rounded-xl p-5 mb-6 flex items-start gap-3">
        <AlertTriangle size={18} className="text-deep mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-deep mb-1">{t("screening.limitation")}</p>
          <p className="text-sm text-deep/80 leading-relaxed">{t("screening.limitation_text")}</p>
        </div>
      </div>

      {/* What it explores */}
      <div className="bg-white rounded-xl border border-border shadow-soft p-6 mb-6">
        <h2 className="font-serif font-semibold text-ink mb-3">{t("screening.what_it_is")}</h2>
        <p className="text-sm text-ink/70 leading-relaxed">{t("screening.what_it_is_desc")}</p>
      </div>

      {/* Consent */}
      <div className="bg-white rounded-xl border border-border shadow-soft p-6 mb-6">
        <div className="flex items-start gap-2 mb-4">
          <Info size={16} className="text-deep mt-0.5 shrink-0" />
          <h2 className="font-serif font-semibold text-ink">{t("screening.consent_heading")}</h2>
        </div>
        <p className="text-sm text-ink/70 leading-relaxed mb-4">{t("screening.consent_text")}</p>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consented}
            onChange={(e) => setConsented(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-deep"
          />
          <span className="text-sm text-ink">
            {t("screening.consent_checkbox", {
              defaultValue:
                "I understand this is a prototype screening tool, and that a clinical CBC blood test is required for definitive medical diagnosis.",
            })}
          </span>
        </label>
      </div>

      {/* Error message */}
      {apiError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-rose-600" />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold mb-0.5">
              {t("screening.notice_heading", { defaultValue: "Screening Notice" })}
            </p>
            <p>{apiError}</p>
          </div>
        </div>
      )}

      {/* Upload form. <fieldset disabled> blocks keyboard access too, unlike pointer-events-none. */}
      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={!consented || loading}
          className={`border-0 p-0 m-0 min-w-0 ${!consented ? "opacity-50" : ""}`}
        >
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <UploadZone
              label={t("screening.upload_eyelid")}
              guidance={t("screening.guidance_eyelid")}
              state={eyelid}
              inputRef={eyelidRef}
              onChange={(e) => {
                setApiError(null);
                void handleFile(e, setEyelid);
              }}
              onRemove={() => {
                setApiError(null);
                setEyelid(emptyUpload());
              }}
            />
            <UploadZone
              label={t("screening.upload_nail")}
              guidance={t("screening.guidance_nail")}
              state={nail}
              inputRef={nailRef}
              onChange={(e) => {
                setApiError(null);
                void handleFile(e, setNail);
              }}
              onRemove={() => {
                setApiError(null);
                setNail(emptyUpload());
              }}
            />
          </div>

          <p className="text-xs text-ink/60 mb-4">{t("screening.nail_validation_notice")}</p>

          <button
            type="submit"
            disabled={loading || !consented}
            className="w-full py-3 bg-deep text-white text-sm font-medium rounded-lg hover:bg-pink transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? t("screening.analyzing") : t("screening.submit")}
          </button>
        </fieldset>
      </form>
    </div>
  );
}

function ErrorBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
      <AlertTriangle size={16} className="shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
}

function WarnBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-3.5 rounded-lg bg-cream border border-deep/20 flex items-start gap-2.5 text-xs text-deep">
      <AlertTriangle size={16} className="shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
}

function UploadZone({
  label,
  guidance,
  state,
  inputRef,
  onChange,
  onRemove,
}: {
  label: string;
  guidance: string;
  state: UploadState;
  inputRef: React.RefObject<HTMLInputElement>;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div>
      <p className="text-sm font-medium text-ink mb-2">{label}</p>
      <p className="text-xs text-ink/50 mb-3 leading-relaxed">{guidance}</p>

      {state.file ? (
        <div className="relative rounded-xl overflow-hidden border border-border">
          {state.preview ? (
            <img src={state.preview} alt="Upload preview" className="w-full h-40 object-cover" />
          ) : (
            // No preview available (HEIC): show a placeholder so the user knows the file was accepted.
            <div className="w-full h-40 bg-blush flex flex-col items-center justify-center gap-2 text-ink/60 px-4">
              <FileImage size={28} />
              <span className="text-xs text-center break-all">{state.file.name}</span>
            </div>
          )}
          <button
            type="button"
            onClick={onRemove}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-ink/60 text-white hover:bg-ink transition-colors"
            aria-label={t("forms.upload.remove")}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full h-36 rounded-xl border-2 border-dashed border-border hover:border-pink bg-blush hover:bg-rose transition-colors flex flex-col items-center justify-center gap-2 text-ink/50 hover:text-deep"
        >
          <Upload size={24} />
          <span className="text-xs">{t("forms.upload.drop_zone")}</span>
          <span className="text-xs text-deep font-medium">{t("forms.upload.browse")}</span>
        </button>
      )}

      {state.error && (
        <p role="alert" className="text-xs text-red-600 mt-2">
          {state.error}
        </p>
      )}

      {/* No `capture` attribute: on Android it forces the camera and hides the gallery.
          Without it the OS picker offers both camera and gallery.
          accept includes image/* so the camera roll isn't filtered out;
          HEIC extensions are added for iOS Safari, which uses extension matching. */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        onChange={onChange}
        className="hidden"
      />
    </div>
  );
}