import { useEffect, useReducer } from "react";
import type { WorkflowState, WorkflowUpdateMessage } from "../types";
import { WORKFLOW_STEPS } from "../types";

function isWorkflowUpdate(value: unknown): value is WorkflowUpdateMessage {
	return (
		!!value &&
		typeof value === "object" &&
		"type" in value &&
		value.type === "workflow_update" &&
		"timestamp" in value &&
		typeof value.timestamp === "number" &&
		"currentStep" in value &&
		(value.currentStep === null || typeof value.currentStep === "string") &&
		"workflowStatus" in value &&
		(value.workflowStatus === "running" ||
			value.workflowStatus === "completed" ||
			value.workflowStatus === "error") &&
		"stepStatuses" in value &&
		value.stepStatuses !== null &&
		typeof value.stepStatuses === "object" &&
		Object.values(value.stepStatuses).every(
			(status: unknown) =>
				status === "pending" ||
				status === "running" ||
				status === "waiting" ||
				status === "completed" ||
				status === "error",
		)
	);
}

type Action =
	| { type: "CONNECTED" }
	| { type: "DISCONNECTED" }
	| { type: "UPDATE"; payload: WorkflowUpdateMessage }
	| { type: "RESET" };

const initialState: WorkflowState = {
	instanceId: null,
	currentStep: null,
	stepStatuses: Object.fromEntries(
		WORKFLOW_STEPS.map((step) => [step.name, "pending"]),
	),
	workflowStatus: "idle",
	wsConnected: false,
};

function workflowReducer(state: WorkflowState, action: Action): WorkflowState {
	switch (action.type) {
		case "CONNECTED":
			return { ...state, wsConnected: true };

		case "DISCONNECTED":
			return { ...state, wsConnected: false };

		case "UPDATE":
			return {
				...state,
				currentStep: action.payload.currentStep,
				stepStatuses: action.payload.stepStatuses,
				workflowStatus: action.payload.workflowStatus,
			};

		case "RESET":
			return { ...initialState };

		default:
			return state;
	}
}

export function useWorkflowWebSocket(instanceId: string | null): WorkflowState {
	const [state, dispatch] = useReducer(workflowReducer, initialState);

	useEffect(() => {
		if (!instanceId) {
			dispatch({ type: "RESET" });
			return;
		}

		// Determine WebSocket protocol based on current location
		const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
		const wsUrl = `${protocol}//${window.location.host}/ws?instanceId=${instanceId}`;

		const ws = new WebSocket(wsUrl);

		ws.onopen = () => {
			dispatch({ type: "CONNECTED" });
		};

		ws.onclose = () => {
			dispatch({ type: "DISCONNECTED" });
		};

		ws.onerror = () => {
			// Connection errors handled by onclose
		};

		ws.onmessage = (event) => {
			try {
				if (typeof event.data !== "string") {
					return;
				}
				const data: unknown = JSON.parse(event.data);

				if (isWorkflowUpdate(data)) {
					dispatch({ type: "UPDATE", payload: data });
				}
			} catch {
				// Ignore malformed messages
			}
		};

		return () => {
			ws.close();
		};
	}, [instanceId]);

	return state;
}
