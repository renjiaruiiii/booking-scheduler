import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Rate } from "k6/metrics";

const method = (__ENV.METHOD || "GET").toUpperCase();
const path = __ENV.TARGET_PATH || "/api/v1/health";
const body = __ENV.BODY || null;
const token = __ENV.TOKEN || "";
const extraHeaders = __ENV.HEADERS ? JSON.parse(__ENV.HEADERS) : {};
const sleepSeconds = Number(__ENV.SLEEP_SECONDS || 1);
const expectedStatuses = (__ENV.EXPECTED_STATUSES || "200,201,202,204")
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isInteger(value));
const mode = __ENV.MODE || "duration";
const responseStatuses = new Counter("response_status");
const unexpectedResponses = new Rate("unexpected_response_rate");

export const options =
  mode === "per-vu-iterations"
    ? {
        scenarios: {
          one_shot: {
            executor: "per-vu-iterations",
            vus: Number(__ENV.VUS || 50),
            iterations: Number(__ENV.ITERATIONS || 1),
            maxDuration: __ENV.MAX_DURATION || "30s",
          },
        },
      }
    : {
        vus: Number(__ENV.VUS || 5),
        duration: __ENV.DURATION || "15s",
      };

export default function () {
  const baseUrl = __ENV.BASE_URL || "http://localhost:3000";
  const headers = {
    ...(body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
  const response = http.request(method, `${baseUrl}${path}`, body, {
    headers,
  });
  const isExpected = expectedStatuses.includes(response.status);
  responseStatuses.add(1, { status: String(response.status) });
  unexpectedResponses.add(!isExpected);
  if (!isExpected && __ENV.DEBUG === "1" && __VU === 1 && __ITER === 0) {
    console.log(`unexpected status=${response.status} body=${response.body}`);
  }
  check(response, {
    "endpoint returns an expected status": () => isExpected,
  });
  if (sleepSeconds > 0) sleep(sleepSeconds);
}
