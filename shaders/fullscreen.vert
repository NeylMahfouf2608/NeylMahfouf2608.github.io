#version 300 es
// Bufferless fullscreen triangle: 3 vertices covering [-1, 1] clip space.
// Zero VBO allocation, avoids diagonal overdraw seam of a fullscreen quad.
out vec2 v_uv;

void main() {
    vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    v_uv = pos;
    gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
