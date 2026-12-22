/**
 * Pricing data — AntDigital DTMaaS (dtmass).
 *
 * Source: GET https://maas-api.antdigital.com/compatible-mode/v1/models?withPrice=true
 *         (fetched 2026-12-22 with the account API key; 80 models).
 * Prices are published in CNY per million tokens (or per second / per piece for
 * media models) and converted to USD at the fixed rate 1 CNY = 1/7.2 USD
 * (7.2 CNY/USD), because OmniRoute cost statistics are USD-denominated.
 *
 * Mapping notes:
 * - Time-of-day priced models (DeepSeek: 闲时/忙时) use the 忙时 (busy, higher) rate.
 * - Input-length tiered models use the lowest tier as the base row and the next
 *   tier as `long_context` (a third tier, present on a few Qwen models, is not
 *   representable in the pricing schema and is ignored).
 * - `INPUT_CACHE_HIT` (or DISPLAY_CACHE_HIT fallback) -> `cached`;
 *   `CACHE_WRITE_5MIN` (or DISPLAY_CACHE_CREATE fallback) -> `cache_creation`.
 * - Video resolution tiers use the lowest resolution as the base row.
 * - Image per-piece prices come from GENERATED_COUNT; token-billed image/video
 *   models use input/output; audio uses per-second or per-character fields.
 */
export const DEFAULT_PRICING_ANTDIGITAL = {
  dtmass: {
    "MiniMax-M2.5": {
      input: 0.291667,
      output: 1.166667,
      cached: 0.058333,
    },
    agentar_image_basic: {
      input: 0.486111,
      output: 2.916667,
    },
    agentar_image_pro: {
      input: 4.861111,
      output: 29.166667,
      cached: 1.215278,
    },
    agentar_video_pro: {
      output: 6.388889,
    },
    "deepseek-flash": {
      input: 0.277778,
      output: 1.111111,
      cached: 0.005556,
    },
    "deepseek-v4-flash-0731": {
      input: 0.291667,
      output: 0.875,
      cached: 0.029167,
    },
    "deepseek-v4-pro": {
      input: 1.666667,
      output: 3.333333,
      cached: 0.138889,
    },
    "deepseek-v4-pro-0813": {
      input: 0.9375,
      output: 2.8125,
      cached: 0.09375,
    },
    "deepseek-v4.1-flash-1017": {
      input: 0.277778,
      output: 1.111111,
      cached: 0.005556,
    },
    "deepseek-v4.1-flash-1214": {
      input: 0.277778,
      output: 1.111111,
      cached: 0.005556,
    },
    "glm-5.1": {
      input: 0.833333,
      output: 3.333333,
      cached: 0.166667,
      cache_creation: 1.041667,
      long_context: {
        threshold: 32000,
        input: 1.111111,
        output: 3.888889,
        cached: 0.222222,
        cache_creation: 0.138889,
      },
    },
    "glm-5.2": {
      input: 0.722222,
      output: 2.527778,
      cached: 0.180556,
    },
    "glm-5.3": {
      input: 0.944444,
      output: 3.305556,
      cached: 0.236111,
    },
    "glm-5.3-flash": {
      input: 0.111111,
      output: 0.388889,
      cached: 0.031944,
    },
    "glm-5.4": {
      input: 1.111111,
      output: 3.888889,
      cached: 0.277778,
    },
    "happyhorse-1.0-i2v": {
      output_cost_per_video_per_second: 0.1,
    },
    "happyhorse-1.0-r2v": {
      output_cost_per_video_per_second: 0.1,
    },
    "happyhorse-1.0-t2v": {
      output_cost_per_video_per_second: 0.1,
    },
    "happyhorse-1.0-video-edit": {
      output_cost_per_video_per_second: 0.1,
    },
    "happyhorse-1.1-i2v": {
      output_cost_per_video_per_second: 0.075,
    },
    "happyhorse-1.1-r2v": {
      output_cost_per_video_per_second: 0.075,
    },
    "happyhorse-1.1-t2v": {
      output_cost_per_video_per_second: 0.075,
    },
    happywan: {
      output_cost_per_video_per_second: 0.041667,
      input_cost_per_video_per_second: 0.041667,
    },
    "happywan-prime": {
      output_cost_per_video_per_second: 0.0625,
      input_cost_per_video_per_second: 0.0375,
    },
    "kimi-k2.6": {
      input: 0.902778,
      output: 3.75,
      cached: 0.194444,
      cache_creation: 1.128472,
    },
    "kimi-k2.7-code": {
      input: 0.902778,
      output: 3.75,
      cached: 0.180556,
      cache_creation: 1.128472,
    },
    "kimi-k3": {
      input: 2.777778,
      output: 13.888889,
      cached: 0.277778,
      cache_creation: 2.777778,
    },
    "kimi-k3.1-pro": {
      input: 1.805556,
      output: 9.444444,
      cached: 0.180556,
      cache_creation: 1.805556,
    },
    "ling-3.0-flash-fin": {
      input: 0.038889,
      output: 0.116667,
      cached: 0.007778,
    },
    "ling-3.0-flash-sante": {
      input: 0.038889,
      output: 0.116667,
      cached: 0.007778,
    },
    "ling-3.0-flash-vl": {
      input: 0.069444,
      output: 0.208333,
      cached: 0.013889,
    },
    "ling-3.1-flash": {
      input: 0.069444,
      output: 0.208333,
      cached: 0.013889,
    },
    "ling-3.2-air": {
      input: 0.019444,
      output: 0.058333,
      cached: 0.003889,
    },
    "ling-3.2-flash": {
      input: 0.277778,
      output: 0.833333,
      cached: 0.055556,
    },
    "lingdt-3.0-flash": {
      input: 0.019444,
      output: 0.058333,
      cached: 0.003889,
    },
    "lingdt-decision-1.0": {
      input: 0.0,
      output: 0.0,
    },
    "lingdt-decision-1.1-27b": {
      input: 0.027778,
    },
    "lingdt-decision-1.1-4b": {
      input: 0.013889,
    },
    "lingdt-decision-vl-1.0-4b": {
      input: 0.013889,
    },
    "lingsante-3.1-air-vl": {
      input: 0.0,
      output: 0.0,
      cached: 0.0,
    },
    "lingsante-3.1-flash": {
      input: 0.0,
      output: 0.0,
      cached: 0.0,
    },
    "lingsante-medguard-4b": {
      input: 0.0,
      output: 0.0,
      cached: 0.0,
    },
    "minimax-h3": {
      output_cost_per_video_per_second: 0.0625,
      input_cost_per_video_per_second: 0.0625,
      input_cost_per_image: 0.025,
    },
    "minimax-h3-fast": {
      output_cost_per_video_per_second: 0.041667,
      input_cost_per_video_per_second: 0.041667,
      input_cost_per_image: 0.027778,
    },
    "minimax-h3-image": {
      input: 2.083333,
      output: 3.472222,
    },
    "minimax-h3-image-highspeed": {
      input: 2.083333,
      output: 6.944444,
    },
    "minimax-m2.7": {
      input: 0.291667,
      output: 1.166667,
      cached: 0.058333,
      cache_creation: 0.364583,
    },
    "minimax-m3": {
      input: 0.291667,
      output: 1.166667,
      cached: 0.058333,
      long_context: {
        threshold: 512000,
        input: 0.583333,
        output: 2.333333,
        cached: 0.116667,
      },
    },
    "minimax-m3.1-flash": {
      input: 0.138889,
      output: 0.555556,
      cached: 0.013889,
    },
    "minimax-m4": {
      input: 0.694444,
      output: 2.777778,
      cached: 0.041667,
    },
    "qwen-audio-3.1-tts-next": {
      input: 0.833333,
      output: 1.666667,
    },
    "qwen-coder-turbo": {
      input: 0.277778,
      output: 0.833333,
    },
    "qwen-image-2.0": {
      output_cost_per_image: 0.027778,
    },
    "qwen-image-max": {
      output_cost_per_image: 0.069444,
    },
    "qwen-image-plus": {
      output_cost_per_image: 0.027778,
    },
    "qwen3-asr-flash": {
      input_cost_per_second: 2.8e-5,
    },
    "qwen3-asr-flash-filetrans": {
      input_cost_per_second: 2.8e-5,
    },
    "qwen3-coder-flash": {
      input: 0.138889,
      output: 0.555556,
      cached: 0.013889,
      cache_creation: 0.173611,
    },
    "qwen3-rerank": {
      input: 0.069444,
    },
    "qwen3-tts-flash": {
      output_cost_per_character: 1.11111e-5,
    },
    "qwen3-vl-plus": {
      input: 0.138889,
      output: 1.388889,
      cached: 0.013889,
      cache_creation: 0.173611,
      long_context: {
        threshold: 32000,
        input: 0.208333,
        output: 2.083333,
        cached: 0.020833,
        cache_creation: 0.261111,
      },
    },
    "qwen3.5-27b": {
      input: 0.083333,
      output: 0.666667,
      long_context: {
        threshold: 128000,
        input: 0.25,
        output: 2.0,
      },
    },
    "qwen3.5-plus": {
      input: 0.111111,
      output: 0.666667,
      cached: 0.011111,
      cache_creation: 0.138889,
      long_context: {
        threshold: 128000,
        input: 0.277778,
        output: 1.666667,
        cached: 0.027778,
        cache_creation: 0.347222,
      },
    },
    "qwen3.6-flash": {
      input: 0.166667,
      output: 1.0,
      cached: 0.016667,
      cache_creation: 0.208333,
      long_context: {
        threshold: 256000,
        input: 0.666667,
        output: 4.0,
        cached: 0.066667,
        cache_creation: 0.833333,
      },
    },
    "qwen3.6-plus": {
      input: 0.277778,
      output: 1.666667,
      cached: 0.027778,
      cache_creation: 0.347222,
      long_context: {
        threshold: 256000,
        input: 1.111111,
        output: 6.666667,
        cached: 0.111111,
        cache_creation: 1.388889,
      },
    },
    "qwen3.7-flash": {
      input: 0.027778,
      output: 0.111111,
      cached: 0.005556,
      cache_creation: 0.034722,
      long_context: {
        threshold: 32000,
        input: 0.083333,
        output: 0.333333,
        cached: 0.016667,
        cache_creation: 0.104167,
      },
    },
    "qwen3.7-max": {
      input: 1.666667,
      output: 5.0,
      cached: 0.333333,
      cache_creation: 2.083333,
    },
    "qwen3.7-plus": {
      input: 0.180556,
      output: 0.722222,
      cached: 0.036111,
      cache_creation: 0.225694,
      long_context: {
        threshold: 256000,
        input: 0.541667,
        output: 2.166667,
        cached: 0.108333,
        cache_creation: 0.677083,
      },
    },
    "qwen3.8-flash": {
      input: 0.111111,
      output: 0.375,
      cached: 0.013889,
      cache_creation: 0.173611,
    },
    "qwen3.8-max": {
      input: 1.5,
      output: 4.5,
      cached: 0.1875,
      cache_creation: 1.875,
    },
    "qwen4-max": {
      input: 1.388889,
      output: 4.166667,
      cached: 0.069444,
      cache_creation: 1.736111,
    },
    "step-3.7-flash": {
      input: 0.190278,
      output: 1.125,
      cached: 0.0375,
    },
    "text-embedding-v4": {
      input: 0.069444,
    },
    "wan2.6-t2i": {
      output_cost_per_image: 0.002222,
    },
    "wan2.7-i2v": {
      output_cost_per_video_per_second: 0.083333,
    },
    "wan2.7-image": {
      output_cost_per_image: 0.027778,
    },
    "wan2.7-r2v": {
      output_cost_per_video_per_second: 0.083333,
      input_cost_per_video_per_second: 0.083333,
    },
    "wan2.7-t2v": {
      output_cost_per_video_per_second: 0.083333,
    },
    "wan2.7-videoedit": {
      output_cost_per_video_per_second: 0.083333,
      input_cost_per_video_per_second: 0.083333,
    },
    "wan3.0-video": {
      output_cost_per_video_per_second: 0.041667,
      input_cost_per_video_per_second: 0.041667,
    },
  },
};
