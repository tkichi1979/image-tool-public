#!/usr/bin/env python3
"""
Image Compressor Tool
画像ファイルのサイズはそのまま、ファイルの容量だけを圧縮するツール
"""

import os
import sys
import argparse
from PIL import Image, ImageOps
from pathlib import Path


def compress_image(input_path, output_path=None, quality=85, keep_size=True):
    """
    画像を圧縮する関数
    
    Args:
        input_path (str): 入力画像のパス
        output_path (str): 出力画像のパス（Noneの場合、元ファイルに_compressed追加）
        quality (int): JPEG品質（1-100）
        keep_size (bool): 元のサイズを保つかどうか
    
    Returns:
        tuple: (成功フラグ, 圧縮前サイズ, 圧縮後サイズ)
    """
    try:
        # 入力ファイルの存在確認
        if not os.path.exists(input_path):
            return False, 0, 0, f"ファイルが見つかりません: {input_path}"
        
        # 出力パスの設定
        if output_path is None:
            input_file = Path(input_path)
            output_path = input_file.parent / f"{input_file.stem}_compressed{input_file.suffix}"
        
        # 元ファイルサイズを取得
        original_size = os.path.getsize(input_path)
        
        # 画像を開く
        with Image.open(input_path) as img:
            # EXIFデータを保持しつつ正しい向きに回転
            img = ImageOps.exif_transpose(img)
            
            # 元の画像サイズを保存
            original_dimensions = img.size
            
            # RGBAをRGBに変換（JPEG保存のため）
            if img.mode in ('RGBA', 'LA', 'P'):
                # 透明度がある場合は白背景で合成
                rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                rgb_img.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
                img = rgb_img
            elif img.mode not in ('RGB', 'L'):
                img = img.convert('RGB')
            
            # サイズを保つ場合、リサイズしない
            if keep_size and img.size != original_dimensions:
                img = img.resize(original_dimensions, Image.Resampling.LANCZOS)
            
            # 画像を保存（品質を指定して圧縮）
            save_kwargs = {
                'format': 'JPEG',
                'quality': quality,
                'optimize': True,
                'progressive': True
            }
            
            img.save(output_path, **save_kwargs)
        
        # 圧縮後のファイルサイズを取得
        compressed_size = os.path.getsize(output_path)
        
        return True, original_size, compressed_size, None
        
    except Exception as e:
        return False, 0, 0, f"エラー: {str(e)}"


def format_size(size_bytes):
    """バイト数を読みやすい形式に変換"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"


def main():
    parser = argparse.ArgumentParser(
        description='画像ファイルのサイズはそのまま、ファイルの容量だけを圧縮するツール'
    )
    parser.add_argument('input', help='圧縮する画像ファイルのパス')
    parser.add_argument('-o', '--output', help='出力ファイルのパス（省略時は自動生成）')
    parser.add_argument('-q', '--quality', type=int, default=85, 
                       help='JPEG品質 (1-100, デフォルト: 85)')
    parser.add_argument('--no-keep-size', action='store_true',
                       help='元のサイズを保持しない（リサイズを許可）')
    
    args = parser.parse_args()
    
    # 品質の範囲チェック
    if not 1 <= args.quality <= 100:
        print("エラー: 品質は1-100の範囲で指定してください")
        sys.exit(1)
    
    # 圧縮実行
    keep_size = not args.no_keep_size
    success, original_size, compressed_size, error = compress_image(
        args.input, args.output, args.quality, keep_size
    )
    
    if success:
        compression_ratio = (1 - compressed_size / original_size) * 100
        print(f"圧縮完了!")
        print(f"入力ファイル: {args.input}")
        output_file = args.output
        if output_file is None:
            input_path = Path(args.input)
            output_file = input_path.parent / f"{input_path.stem}_compressed.jpg"
        print(f"出力ファイル: {output_file}")
        print(f"元のサイズ: {format_size(original_size)}")
        print(f"圧縮後サイズ: {format_size(compressed_size)}")
        print(f"圧縮率: {compression_ratio:.1f}%")
    else:
        print(f"圧縮に失敗しました: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()