#!/usr/bin/env python3
"""
EcoLekta YOLO11n Raspberry Pi 4 Edge Benchmarking Suite (ONNX vs NCNN)
----------------------------------------------------------------------
This script performs a definitive edge deployment comparison on Raspberry Pi 4
between the two most viable real-time execution backends:
  1. ONNX Runtime (INT8 Quantized)
  2. NCNN (FP32 Unquantized)

Note on Architecture Selection for Capstone:
  Intel OpenVINO was eliminated from this comparative benchmarking suite following 
  preliminary diagnostic evaluations, which proved that Intel NNCF INT8 quantization 
  kernels rely on x86-specific CPU instructions (AVX/VNNI) that are incompatible with 
  the ARMv8 Cortex-A72 architecture of the Raspberry Pi 4.

Workflow per model:
  - Sanity Test: Runs a dummy frame evaluation to verify ARM hardware initialization.
  - Phase 1: Headless Benchmark (300 frames total, first 30 discarded as warm-up)
             Measures: Pure Inference Time (ms), Total Throughput FPS, CPU Usage (%), RAM (MB)
  - Phase 2: Live Display Mode (with real-time FPS HUD overlay and bounding boxes via HDMI)
             Allows interactive validation on real recyclable items. Press 'q' to next/exit.
             
After evaluation, exports publication-ready Matplotlib comparison charts and a JSON report.
"""

import os
import gc
import time
import json
import psutil
import numpy as np
import cv2
import matplotlib.pyplot as plt
from ultralytics import YOLO

# ------------------------------------------------------------------------------
# CONFIGURATION
# ------------------------------------------------------------------------------
TOTAL_FRAMES = 300
WARMUP_FRAMES = 30
CAMERA_INDEX = 0      # Default USB Webcam index
FRAME_WIDTH = 320     # Target capture width (native aspect ratio 4:3 -> 640x480)
FRAME_HEIGHT = 320    # Target capture height
IMGSZ = 320           # YOLO model input size (letterboxes automatically)

MODELS = {
    "ONNX (INT8)": {
        "path": "weights/best_int8.onnx",
        "precision": "INT8 Quantized",
        "color": "#2980b9"  # Vibrant Steel Blue
    },
    "NCNN (FP32)": {
        "path": "weights/best_ncnn_model",
        "precision": "FP16 Unquantized",
        "color": "#e67e22"  # Vivid Orange
    }
}

RESULTS_JSON_PATH = "benchmark_results.json"
PLOTS_IMAGE_PATH = "benchmark_plots.png"

# ------------------------------------------------------------------------------
# HELPER FUNCTIONS
# ------------------------------------------------------------------------------
def init_camera(index, width, height):
    cap = cv2.VideoCapture(index)
    if not cap.isOpened():
        raise RuntimeError(f"Error: Could not open webcam at index {index}. Please verify USB connection.")
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)
    cap.set(cv2.CAP_PROP_FPS, 30)   
    return cap

def print_header(title):
    print("\n" + "=" * 75)
    print(f"  {title}")
    print("=" * 75)

# ------------------------------------------------------------------------------
# MAIN BENCHMARK EXECUTION
# ------------------------------------------------------------------------------
def main():
    print_header("ECOLEKTA RASPBERRY PI 4 EDGE BENCHMARKING SUITE (ONNX vs NCNN)")
    print(f"Config -> Total Frames: {TOTAL_FRAMES} | Warmup Discard: {WARMUP_FRAMES}")
    print(f"Camera -> Index: {CAMERA_INDEX} | Capture Resolution: {FRAME_WIDTH}x{FRAME_HEIGHT}")
    print(f"Model Input Size -> {IMGSZ}x{IMGSZ}\n")

    process = psutil.Process(os.getpid())
    results_summary = {}

    for name, config in MODELS.items():
        model_path = config["path"]
        precision = config["precision"]
        print_header(f"Evaluating Model: {name} [{precision}]")
        
        if not os.path.exists(model_path):
            print(f"[WARNING] Model file or directory not found at '{model_path}'. Skipping...")
            results_summary[name] = {"precision": precision, "status": "FAILED", "reason": "Path not found"}
            continue

        print(f"[*] Loading model from '{model_path}'...")
        try:
            model = YOLO(model_path, task="detect")
            
            # ------------------------------------------------------------------
            # SANITY & COMPATIBILITY CHECK
            # ------------------------------------------------------------------
            print("[*] Performing hardware sanity check on ARM64 CPU...")
            dummy_frame = np.zeros((FRAME_HEIGHT, FRAME_WIDTH, 3), dtype=np.uint8)
            _ = model.predict(source=dummy_frame, imgsz=IMGSZ, verbose=False)
            print("[+] Hardware initialization successful!")

        except Exception as e:
            err_msg = str(e)
            print(f"\n[ERROR] Model '{name}' failed to initialize or infer on this hardware.")
            print(f"[TECHNICAL DETAIL] {err_msg}")
            
            results_summary[name] = {
                "precision": precision,
                "status": "FAILED",
                "error_details": err_msg
            }
            if 'model' in locals():
                del model
            gc.collect()
            continue

        cap = init_camera(CAMERA_INDEX, FRAME_WIDTH, FRAME_HEIGHT)
        
        # ----------------------------------------------------------------------
        # PHASE 1: HEADLESS BENCHMARKING
        # ----------------------------------------------------------------------
        print(f"\n[PHASE 1] Starting Headless Benchmark ({TOTAL_FRAMES} frames)...")
        print("          No display window opened during this phase for accurate profiling.")
        
        inf_times = []
        fps_values = []
        cpu_usages = []
        mem_usages = []

        # Reset CPU usage interval tracker
        psutil.cpu_percent(interval=None)

        for frame_idx in range(1, TOTAL_FRAMES + 1):
            ret, frame = cap.read()
            if not ret:
                print(f"[WARNING] Failed to read frame from webcam at step {frame_idx}.")
                continue

            # Start total throughput timer
            t_start = time.perf_counter()
            
            # Perform inference (headless, verbose=False)
            prediction = model.predict(source=frame, imgsz=IMGSZ, verbose=False)
            
            t_end = time.perf_counter()
            frame_fps = 1.0 / max((t_end - t_start), 1e-6)
            
            # Extract inference speed from Ultralytics results dictionary (in ms)
            speed_dict = prediction[0].speed
            inf_time = speed_dict.get('inference', 0.0)

            # Record metrics after warm-up period
            if frame_idx > WARMUP_FRAMES:
                inf_times.append(inf_time)
                fps_values.append(frame_fps)
                cpu_usages.append(psutil.cpu_percent(interval=None))
                mem_usages.append(process.memory_info().rss / (1024 * 1024))  # Resident Memory in MB

            if frame_idx % 50 == 0 or frame_idx == TOTAL_FRAMES:
                status = " (Warmup)" if frame_idx <= WARMUP_FRAMES else ""
                print(f"  -> Processed {frame_idx:3d}/{TOTAL_FRAMES} frames{status} | Current FPS: {frame_fps:.2f} | Inf: {inf_time:.2f} ms")

        # Compute aggregate statistical metrics
        avg_inf_time = float(np.mean(inf_times))
        std_inf_time = float(np.std(inf_times))
        avg_fps = float(np.mean(fps_values))
        std_fps = float(np.std(fps_values))
        avg_cpu = float(np.mean(cpu_usages))
        avg_mem = float(np.mean(mem_usages))

        print(f"\n[BENCHMARK COMPLETED FOR {name}]")
        print(f"  * Avg Pure Inference Time: {avg_inf_time:.2f} ms (±{std_inf_time:.2f} ms)")
        print(f"  * Avg Total Throughput   : {avg_fps:.2f} FPS (±{std_fps:.2f} FPS)")
        print(f"  * Avg CPU Utilization    : {avg_cpu:.1f} %")
        print(f"  * Avg RAM Consumption    : {avg_mem:.2f} MB")

        results_summary[name] = {
            "precision": precision,
            "status": "SUCCESS",
            "avg_inference_time_ms": round(avg_inf_time, 2),
            "std_inference_time_ms": round(std_inf_time, 2),
            "avg_fps": round(avg_fps, 2),
            "std_fps": round(std_fps, 2),
            "avg_cpu_percent": round(avg_cpu, 2),
            "avg_mem_mb": round(avg_mem, 2)
        }

        # ----------------------------------------------------------------------
        # PHASE 2: LIVE DISPLAY DEMO & VERIFICATION
        # ----------------------------------------------------------------------
        print(f"\n[PHASE 2] Starting Live Display Mode via HDMI for '{name}'.")
        print("          Place physical recyclable materials in front of the webcam.")
        print("          -> Press 'q' in the window to finish and advance to next model / conclusion.\n")
        
        window_title = f"EcoLekta Live Demo - {name} ({precision})"
        cv2.namedWindow(window_title, cv2.WINDOW_AUTOSIZE)

        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            t_demo_start = time.perf_counter()
            prediction = model.predict(source=frame, imgsz=IMGSZ, verbose=False)
            t_demo_end = time.perf_counter()
            
            live_fps = 1.0 / max((t_demo_end - t_demo_start), 1e-6)
            
            # Render bounding boxes and labels onto frame
            annotated_frame = prediction[0].plot()

            # Add HUD overlays
            cv2.rectangle(annotated_frame, (5, 5), (280, 95), (0, 0, 0), -1)
            cv2.putText(annotated_frame, f"Engine: {name}", (15, 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            cv2.putText(annotated_frame, f"Live FPS: {live_fps:.1f}", (15, 56),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            cv2.putText(annotated_frame, "[Press 'q' to Advance]", (15, 83),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 200, 255), 1)

            cv2.imshow(window_title, annotated_frame)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

        # Cleanup current model hardware resources
        cap.release()
        cv2.destroyAllWindows()
        del model
        gc.collect()
        print(f"[Done with {name}] Released memory and hardware resources.")

    # --------------------------------------------------------------------------
    # SUMMARY & PLOT GENERATION
    # --------------------------------------------------------------------------
    if not results_summary:
        print("[ERROR] No models were evaluated. Exiting.")
        return

    print_header("FINAL ECOLEKTA CAPSTONE BENCHMARK COMPARISON SUMMARY (ONNX vs NCNN)")
    print(f"{'Model Name':<16} | {'Precision':<18} | {'Inf Time (ms)':<17} | {'Throughput':<12} | {'CPU (%)':<8} | {'RAM (MB)':<10}")
    print("-" * 93)
    
    successful_models = []
    for name, data in results_summary.items():
        if data.get("status") == "SUCCESS":
            successful_models.append(name)
            inf_str = f"{data['avg_inference_time_ms']:.1f} ±{data['std_inference_time_ms']:.1f}ms"
            fps_str = f"{data['avg_fps']:.2f} FPS"
            print(f"{name:<16} | {data['precision']:<18} | {inf_str:<17} | {fps_str:<12} | {data['avg_cpu_percent']:<8.1f} | {data['avg_mem_mb']:<10.2f}")
        else:
            err_status = data.get("status", "FAILED")
            print(f"{name:<16} | {data['precision']:<18} | {err_status:<17} | {'N/A':<12} | {'N/A':<8} | {'N/A':<10}")

    # Export metrics to JSON
    with open(RESULTS_JSON_PATH, "w") as f:
        json.dump(results_summary, f, indent=4)
    print(f"\n[+] Raw comparative metrics exported to '{RESULTS_JSON_PATH}'")

    # Generate Matplotlib Comparison Charts
    if not successful_models:
        print("[WARNING] No models completed benchmarking successfully. Skipping plot generation.")
        return

    print("[*] Generating publication-ready comparison charts for Capstone defense...")
    colors = [MODELS[m]["color"] for m in successful_models]
    inf_vals = [results_summary[m]["avg_inference_time_ms"] for m in successful_models]
    fps_vals = [results_summary[m]["avg_fps"] for m in successful_models]
    cpu_vals = [results_summary[m]["avg_cpu_percent"] for m in successful_models]
    mem_vals = [results_summary[m]["avg_mem_mb"] for m in successful_models]

    fig, axs = plt.subplots(2, 2, figsize=(12, 8.5))
    fig.suptitle("EcoLekta YOLO11n Edge Benchmark: ONNX INT8 vs NCNN FP32 (Raspberry Pi 4)", fontsize=15, fontweight="bold", y=0.98)

    # Helper function for rendering bold labels directly above each bar
    def annotate_bars(ax, suffix=""):
        for bar in ax.patches:
            height = bar.get_height()
            ax.annotate(f'{height:.1f}{suffix}',
                        xy=(bar.get_x() + bar.get_width() / 2, height),
                        xytext=(0, 4),  # 4 points vertical offset
                        textcoords="offset points",
                        ha='center', va='bottom', fontsize=11, fontweight="bold", color="#2c3e50")

    bar_width = 0.38

    # 1. Inference Time (Lower is better)
    axs[0, 0].bar(successful_models, inf_vals, color=colors, alpha=0.9, width=bar_width)
    axs[0, 0].set_title("Pure Tensor Inference Time (Lower is Better)", fontweight="bold")
    axs[0, 0].set_ylabel("Execution Time (ms)")
    axs[0, 0].grid(axis="y", linestyle="--", alpha=0.5)
    axs[0, 0].set_ylim(0, max(inf_vals) * 1.25 if inf_vals else 100)
    annotate_bars(axs[0, 0], " ms")

    # 2. FPS Throughput (Higher is better)
    axs[0, 1].bar(successful_models, fps_vals, color=colors, alpha=0.9, width=bar_width)
    axs[0, 1].set_title("Total Pipeline Throughput (Higher is Better)", fontweight="bold")
    axs[0, 1].set_ylabel("Frames Per Second (FPS)")
    axs[0, 1].grid(axis="y", linestyle="--", alpha=0.5)
    axs[0, 1].set_ylim(0, max(fps_vals) * 1.25 if fps_vals else 30)
    annotate_bars(axs[0, 1], " FPS")

    # 3. CPU Utilization
    axs[1, 0].bar(successful_models, cpu_vals, color=colors, alpha=0.9, width=bar_width)
    axs[1, 0].set_title("Average CPU Core Utilization (4 Cores = 400% Max)", fontweight="bold")
    axs[1, 0].set_ylabel("CPU Usage (%)")
    axs[1, 0].grid(axis="y", linestyle="--", alpha=0.5)
    axs[1, 0].set_ylim(0, max(cpu_vals) * 1.25 if cpu_vals else 200)
    annotate_bars(axs[1, 0], "%")

    # 4. RAM Consumption
    axs[1, 1].bar(successful_models, mem_vals, color=colors, alpha=0.9, width=bar_width)
    axs[1, 1].set_title("Resident RAM Consumption (MB)", fontweight="bold")
    axs[1, 1].set_ylabel("Memory Allocated (MB)")
    axs[1, 1].grid(axis="y", linestyle="--", alpha=0.5)
    axs[1, 1].set_ylim(0, max(mem_vals) * 1.25 if mem_vals else 500)
    annotate_bars(axs[1, 1], " MB")

    plt.tight_layout()
    fig.subplots_adjust(top=0.92, hspace=0.28)
    plt.savefig(PLOTS_IMAGE_PATH, dpi=300)
    print(f"[+] High-resolution comparison charts saved to '{PLOTS_IMAGE_PATH}' (300 DPI)")

    # Display charts directly on screen
    print("[*] Displaying charts on monitor. Close the graphical window to complete the evaluation.")
    try:
        plt.show()
    except Exception as e:
        print(f"[NOTE] Could not open GUI plot window directly on display: {e}")

    print("\n[+] EcoLekta Evaluation Suite concluded successfully. Best of luck with your Capstone defense!\n")

if __name__ == "__main__":
    main()
