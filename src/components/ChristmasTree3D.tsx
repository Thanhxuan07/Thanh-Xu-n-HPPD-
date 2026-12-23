import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Loader2, Pause, Play, RotateCcw, AlertTriangle } from 'lucide-react';

interface ChristmasTree3DProps {
    modelUrl?: string;
    autoRotate?: boolean;
    snow?: boolean;
    glow?: boolean;
    lights?: boolean;
    star?: boolean;
    ornaments?: boolean;
    gifts?: boolean;
    scaleMultiplier?: number;
}

/**
 * Dựng cây thông Noel 3D bằng Three.js (tán lá, dây đèn vàng, quả châu đỏ/vàng,
 * ngôi sao đỉnh và hộp quà đỏ–vàng dưới gốc) để xoay 360° mượt mà khi chưa có file .glb.
 */
function buildProceduralChristmasTree(options: {
    lights: boolean;
    star: boolean;
    ornaments: boolean;
    gifts: boolean;
    glow: boolean;
}) {
    const group = new THREE.Group();
    const twinkleMaterials: Array<{ mat: THREE.MeshStandardMaterial; phase: number; speed: number }> = [];

    // 1. Thân cây gỗ
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.65, 16);
    const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x4a2e19,
        roughness: 0.9,
    });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.32;
    group.add(trunk);

    // 2. Các tầng tán lá thông xanh đậm
    const tiers = [
        { y: 0.95, r: 1.12, h: 0.92, color: 0x0f3b23 },
        { y: 1.48, r: 0.94, h: 0.85, color: 0x12472a },
        { y: 1.98, r: 0.76, h: 0.78, color: 0x165231 },
        { y: 2.43, r: 0.58, h: 0.68, color: 0x195c37 },
        { y: 2.82, r: 0.41, h: 0.56, color: 0x1d683f },
        { y: 3.16, r: 0.24, h: 0.44, color: 0x227548 },
    ];

    tiers.forEach((t) => {
        const coneGeo = new THREE.ConeGeometry(t.r, t.h, 24);
        const coneMat = new THREE.MeshStandardMaterial({
            color: t.color,
            roughness: 0.72,
            metalness: 0.08,
        });
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.y = t.y;
        group.add(cone);

        // Viền tuyết / nhánh nhẹ quanh mép tầng lá
        const rimGeo = new THREE.TorusGeometry(t.r * 0.92, 0.035, 8, 28);
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0x1e603b,
            roughness: 0.8,
        });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = t.y - t.h * 0.42;
        group.add(rim);
    });

    // 3. Quả châu đỏ & vàng champagne quanh tán cây
    if (options.ornaments) {
        const redMat = new THREE.MeshStandardMaterial({
            color: 0xb31b34,
            roughness: 0.22,
            metalness: 0.65,
            emissive: 0x3a060e,
            emissiveIntensity: 0.4,
        });
        const goldMat = new THREE.MeshStandardMaterial({
            color: 0xe6bf65,
            roughness: 0.2,
            metalness: 0.85,
            emissive: 0x4f380b,
            emissiveIntensity: 0.35,
        });
        const ballGeo = new THREE.SphereGeometry(0.068, 16, 16);

        tiers.forEach((t, idx) => {
            const count = Math.max(4, 10 - idx * 1);
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + idx * 0.55;
                const radius = t.r * 0.78;
                const ball = new THREE.Mesh(ballGeo, (i + idx) % 2 === 0 ? redMat : goldMat);
                ball.position.set(
                    Math.cos(angle) * radius,
                    t.y - t.h * 0.25 + (i % 2) * 0.08,
                    Math.sin(angle) * radius
                );
                group.add(ball);
            }
        });
    }

    // 4. Dây đèn LED vàng quấn xoắn ốc quanh cây
    if (options.lights) {
        const bulbGeo = new THREE.SphereGeometry(0.032, 10, 10);
        const totalBulbs = 72;
        for (let i = 0; i < totalBulbs; i++) {
            const p = i / totalBulbs;
            const y = 0.65 + p * 2.55;
            const maxR = (1 - p) * 1.08 + 0.06;
            const angle = p * Math.PI * 13;

            const mat = new THREE.MeshStandardMaterial({
                color: i % 3 === 0 ? 0xfff5cc : 0xffd166,
                emissive: i % 3 === 0 ? 0xffe699 : 0xffb703,
                emissiveIntensity: 1.8,
                roughness: 0.2,
            });
            const bulb = new THREE.Mesh(bulbGeo, mat);
            bulb.position.set(Math.cos(angle) * maxR, y, Math.sin(angle) * maxR);
            group.add(bulb);
            twinkleMaterials.push({ mat, phase: i * 0.45, speed: 2.2 + (i % 5) * 0.4 });
        }
    }

    // 5. Ngôi sao vàng phát sáng trên đỉnh
    if (options.star) {
        const starShape = new THREE.Shape();
        const spikes = 5;
        const outerRadius = 0.24;
        const innerRadius = 0.1;
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerRadius : innerRadius;
            const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) starShape.moveTo(x, y);
            else starShape.lineTo(x, y);
        }
        starShape.closePath();

        const starGeo = new THREE.ExtrudeGeometry(starShape, {
            depth: 0.06,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.015,
            bevelSegments: 2,
        });
        starGeo.center();

        const starMat = new THREE.MeshStandardMaterial({
            color: 0xffe08a,
            emissive: 0xffc847,
            emissiveIntensity: options.glow ? 1.6 : 0.8,
            metalness: 0.85,
            roughness: 0.18,
        });
        const starMesh = new THREE.Mesh(starGeo, starMat);
        starMesh.position.y = 3.45;
        group.add(starMesh);
    }

    // 6. Các hộp quà đỏ & vàng xếp quanh gốc cây
    if (options.gifts) {
        const giftSpecs = [
            { x: -0.68, z: 0.56, w: 0.42, h: 0.34, d: 0.38, box: 0x9e1b32, rib: 0xe6c16d, rot: 0.3 },
            { x: 0.62, z: 0.58, w: 0.38, h: 0.3, d: 0.38, box: 0xc99c3c, rib: 0x9e1b32, rot: -0.25 },
            { x: 0.05, z: 0.78, w: 0.46, h: 0.32, d: 0.36, box: 0x8f1d32, rib: 0xf4dc9d, rot: 0.08 },
            { x: -0.82, z: -0.22, w: 0.36, h: 0.42, d: 0.36, box: 0xd4ae5e, rib: 0x8f1d32, rot: 0.5 },
            { x: 0.78, z: -0.26, w: 0.44, h: 0.28, d: 0.36, box: 0xa62038, rib: 0xe8c882, rot: -0.45 },
            { x: -0.28, z: -0.78, w: 0.4, h: 0.34, d: 0.34, box: 0xc8a04c, rib: 0xa62038, rot: 0.2 },
            { x: 0.36, z: -0.76, w: 0.34, h: 0.3, d: 0.34, box: 0x941e33, rib: 0xe8c882, rot: -0.15 },
        ];

        giftSpecs.forEach((g) => {
            const boxGroup = new THREE.Group();
            const boxGeo = new THREE.BoxGeometry(g.w, g.h, g.d);
            const boxMat = new THREE.MeshStandardMaterial({
                color: g.box,
                roughness: 0.42,
                metalness: 0.2,
            });
            const boxMesh = new THREE.Mesh(boxGeo, boxMat);
            boxGroup.add(boxMesh);

            const ribMat = new THREE.MeshStandardMaterial({
                color: g.rib,
                roughness: 0.25,
                metalness: 0.65,
            });
            const rib1 = new THREE.Mesh(new THREE.BoxGeometry(g.w + 0.015, g.h + 0.015, 0.06), ribMat);
            const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, g.h + 0.015, g.d + 0.015), ribMat);
            boxGroup.add(rib1, rib2);

            boxGroup.position.set(g.x, g.h / 2, g.z);
            boxGroup.rotation.y = g.rot;
            group.add(boxGroup);
        });
    }

    return { group, twinkleMaterials };
}

export const ChristmasTree3D: React.FC<ChristmasTree3DProps> = ({
    modelUrl,
    autoRotate = true,
    snow = true,
    glow = true,
    lights = true,
    star = true,
    ornaments = true,
    gifts = true,
    scaleMultiplier = 1,
}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isRotating, setIsRotating] = useState(autoRotate);

    useEffect(() => {
        setIsRotating(autoRotate);
    }, [autoRotate]);

    useEffect(() => {
        if (controlsRef.current) {
            controlsRef.current.autoRotate = isRotating;
        }
    }, [isRotating]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        setLoading(true);
        setError(null);

        const width = container.clientWidth || 360;
        const height = container.clientHeight || 420;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 2.2, 6.2);

        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
            setError('Thiết bị không hỗ trợ WebGL để hiển thị cây thông 3D.');
            setLoading(false);
            return;
        }

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = false;
        controls.minDistance = 2.6;
        controls.maxDistance = 11.5;
        controls.maxPolarAngle = Math.PI * 0.54;
        controls.autoRotate = isRotating;
        controls.autoRotateSpeed = 1.3;
        controls.target.set(0, 1.55, 0);
        controlsRef.current = controls;

        const handleStart = () => setIsRotating(false);
        controls.addEventListener('start', handleStart);

        // Ánh sáng Noel ấm áp
        const ambient = new THREE.AmbientLight(0xfff4de, 1.05);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffe0a3, 2.3);
        keyLight.position.set(4, 7, 5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x78c4aa, 1.25);
        rimLight.position.set(-4, 4, -5);
        scene.add(rimLight);

        if (glow) {
            const warmCore = new THREE.PointLight(0xffbe5c, 4.8, 12);
            warmCore.position.set(0, 1.9, 1.8);
            scene.add(warmCore);
        }

        // Bục tròn viền vàng champagne
        const ringGeo = new THREE.RingGeometry(1.25, 1.34, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xe8c882,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: glow ? 0.6 : 0.25,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.01;
        scene.add(ring);

        const floorGeo = new THREE.CircleGeometry(1.32, 64);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x0b211a,
            roughness: 0.72,
            metalness: 0.25,
            transparent: true,
            opacity: 0.72,
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        scene.add(floor);

        // Tuyết rơi 3D
        let snowPoints: THREE.Points | null = null;
        if (snow) {
            const count = 280;
            const positions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 9.5;
                positions[i * 3 + 1] = Math.random() * 6.5;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
            }
            const snowGeo = new THREE.BufferGeometry();
            snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const snowMat = new THREE.PointsMaterial({
                color: 0xfbf7ef,
                size: 0.06,
                transparent: true,
                opacity: 0.8,
                depthWrite: false,
            });
            snowPoints = new THREE.Points(snowGeo, snowMat);
            scene.add(snowPoints);
        }

        let disposed = false;
        let twinkleList: Array<{ mat: THREE.MeshStandardMaterial; phase: number; speed: number }> = [];

        const useGltf = Boolean(modelUrl && /\.(glb|gltf)(\?.*)?$/i.test(modelUrl));

        if (useGltf && modelUrl) {
            const loader = new GLTFLoader();
            loader.load(
                modelUrl,
                (gltf) => {
                    if (disposed) return;
                    const model = gltf.scene;
                    const box = new THREE.Box3().setFromObject(model);
                    const size = box.getSize(new THREE.Vector3());
                    const center = box.getCenter(new THREE.Vector3());
                    const maxDim = Math.max(size.x, size.y, size.z) || 1;
                    const targetHeight = 2.85 * Math.min(1.4, Math.max(0.65, scaleMultiplier));
                    const scale = targetHeight / maxDim;

                    model.scale.setScalar(scale);
                    model.position.x = -center.x * scale;
                    model.position.z = -center.z * scale;
                    model.position.y = -box.min.y * scale;
                    scene.add(model);

                    const nextBox = new THREE.Box3().setFromObject(model);
                    const nextCenter = nextBox.getCenter(new THREE.Vector3());
                    controls.target.copy(nextCenter);
                    camera.position.set(0, nextCenter.y + 0.5, 5.2);
                    controls.update();
                    setLoading(false);
                },
                undefined,
             
                    (err) => {
    if (disposed) return;
    console.error('GLTF load error:', err);
    setError('Không thể tải mô hình 3D. Vui lòng kiểm tra file GLB/GLTF.');
    setLoading(false);
}
      );
    } else {
    // Không có file .glb → Dựng cây thông 3D Three.js xoay 360° thật
    const built = buildProceduralChristmasTree({ lights, star, ornaments, gifts, glow });
    const s = Math.min(1.25, Math.max(0.75, scaleMultiplier));
    built.group.scale.setScalar(s);
    scene.add(built.group);
    twinkleList = built.twinkleMaterials;
    controls.target.set(0, 1.55 * s, 0);
    camera.position.set(0, 2.2 * s, 6.0);
    controls.update();
    setLoading(false);
}

const onResize = () => {
    if (!container || disposed) return;
    const w = container.clientWidth || 360;
    const h = container.clientHeight || 420;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
};
window.addEventListener('resize', onResize);

let raf = 0;
const clock = new THREE.Clock();
const animate = () => {
    if (disposed) return;
    raf = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    if (twinkleList.length > 0) {
        for (const item of twinkleList) {
            item.mat.emissiveIntensity = 1.0 + Math.sin(elapsed * item.speed + item.phase) * 0.9;
        }
    }

    if (snowPoints) {
        const attr = snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
            let y = attr.getY(i) - 0.012;
            if (y < 0) y = 6.5;
            attr.setY(i, y);
        }
        attr.needsUpdate = true;
        snowPoints.rotation.y += 0.0008;
    }

    controls.update();
    renderer.render(scene, camera);
};
animate();

return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    controls.removeEventListener('start', handleStart);
    controls.dispose();
    renderer.dispose();
    controlsRef.current = null;
};
  }, [modelUrl, snow, glow, lights, star, ornaments, gifts, scaleMultiplier]);

const handleResetView = () => {
    controlsRef.current?.reset();
    setIsRotating(true);
};

return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-[2rem] border border-champagne-300/25 bg-pine-950/60 shadow-2xl sm:h-[520px]">
        <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-pine-950/80 text-champagne-200 backdrop-blur-sm">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span className="text-xs tracking-widest uppercase">Đang tải cây thông 3D...</span>
            </div>
        )}

        {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-pine-950/90 p-6 text-center">
                <AlertTriangle className="h-8 w-8 text-champagne-300" />
                <p className="max-w-sm text-sm text-snow-200/85">{error}</p>
            </div>
        )}

        {!loading && !error && (
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-champagne-300/25 bg-pine-950/75 px-3 py-1.5 backdrop-blur-md">
                <button
                    type="button"
                    onClick={() => setIsRotating((v) => !v)}
                    className="flex items-center gap-1.5 text-[11px] font-medium text-champagne-100 transition hover:text-champagne-300"
                >
                    {isRotating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isRotating ? 'Tạm dừng xoay' : 'Tự động xoay'}</span>
                </button>
                <span className="h-3.5 w-px bg-champagne-300/25" />
                <button
                    type="button"
                    onClick={handleResetView}
                    className="flex items-center gap-1 text-[11px] font-medium text-champagne-100 transition hover:text-champagne-300"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Đặt lại góc</span>
                </button>
            </div>
        )}
    </div>
);
};