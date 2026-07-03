import { NextRequest } from 'next/server';
import WebSocket from 'ws';

export const dynamic = 'force-dynamic';

// Store active WebSocket connections
const clients = new Set<any>();
let esp32Connection: WebSocket | null = null;
let esp32Url = 'ws://192.168.4.1/ws';

export async function GET(request: NextRequest) {
    // This endpoint uses Server-Sent Events (SSE) to stream data to the client
    // SSE is used because Next.js API routes don't support WebSocket upgrades

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        start(controller) {
            // Store this client
            const client = {
                send: (data: string) => {
                    controller.enqueue(encoder.encode(`data: ${data}\n\n`));
                }
            };

            clients.add(client);

            // Connect to ESP32 if not already connected
            if (!esp32Connection || esp32Connection.readyState !== WebSocket.OPEN) {
                connectToESP32();
            }

            // Send initial connection message
            client.send(JSON.stringify({ type: 'connected', message: 'Connected to API' }));

            // Cleanup on close
            request.signal.addEventListener('abort', () => {
                clients.delete(client);
                controller.close();
            });
        }
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}

export async function POST(request: NextRequest) {
    const body = await request.json();

    if (body.action === 'connect') {
        esp32Url = body.url || esp32Url;
        connectToESP32();
        return Response.json({ success: true, message: 'Connecting to ESP32...' });
    }

    if (body.action === 'disconnect') {
        disconnectFromESP32();
        return Response.json({ success: true, message: 'Disconnected from ESP32' });
    }

    return Response.json({ success: false, message: 'Unknown action' });
}

function connectToESP32() {
    if (esp32Connection && esp32Connection.readyState === WebSocket.OPEN) {
        return;
    }

    try {
        esp32Connection = new WebSocket(esp32Url);

        esp32Connection.on('open', () => {
            console.log('Connected to ESP32');
            broadcastToClients(JSON.stringify({
                type: 'esp32_connected',
                message: 'Connected to ESP32'
            }));
        });

        esp32Connection.on('message', (data) => {
            // Forward ESP32 messages to all connected clients
            broadcastToClients(data.toString());
        });

        esp32Connection.on('error', (error) => {
            console.error('ESP32 WebSocket error:', error);
            broadcastToClients(JSON.stringify({
                type: 'error',
                message: 'ESP32 connection error'
            }));
        });

        esp32Connection.on('close', () => {
            console.log('ESP32 connection closed');
            broadcastToClients(JSON.stringify({
                type: 'esp32_disconnected',
                message: 'Disconnected from ESP32'
            }));
            esp32Connection = null;
        });
    } catch (error) {
        console.error('Failed to connect to ESP32:', error);
        broadcastToClients(JSON.stringify({
            type: 'error',
            message: 'Failed to connect to ESP32'
        }));
    }
}

function disconnectFromESP32() {
    if (esp32Connection) {
        esp32Connection.close();
        esp32Connection = null;
    }
}

function broadcastToClients(data: string) {
    clients.forEach((client: any) => {
        try {
            client.send(data);
        } catch (error) {
            console.error('Error sending to client:', error);
        }
    });
}
