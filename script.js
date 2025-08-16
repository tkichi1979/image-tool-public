document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const emailInput = document.getElementById('email');
    const successMessage = document.getElementById('successMessage');
    
    // フォーム送信イベント
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        
        // バリデーション
        if (!isValidEmail(email)) {
            showError('有効なメールアドレスを入力してください');
            return;
        }
        
        // 登録処理をシミュレート
        submitEmail(email);
    });
    
    // メールアドレスのバリデーション
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // エラーメッセージ表示
    function showError(message) {
        // 既存のエラーメッセージを削除
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // エラーメッセージを作成・表示
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            background: #f8d7da;
            color: #721c24;
            padding: 1rem;
            border-radius: 10px;
            margin-top: 1rem;
            border: 1px solid #f5c6cb;
            text-align: center;
        `;
        errorDiv.textContent = message;
        
        signupForm.appendChild(errorDiv);
        
        // 3秒後にエラーメッセージを削除
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 3000);
        
        // エラー時の入力フィールドハイライト
        emailInput.style.borderColor = '#dc3545';
        emailInput.focus();
        
        setTimeout(() => {
            emailInput.style.borderColor = '#e1e5e9';
        }, 3000);
    }
    
    // メール登録処理
    function submitEmail(email) {
        const submitBtn = signupForm.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        
        // ローディング状態
        submitBtn.textContent = '登録中...';
        submitBtn.disabled = true;
        
        // 登録処理をシミュレート（実際の実装では、ここでサーバーにリクエストを送信）
        setTimeout(() => {
            // 成功時の処理
            signupForm.style.display = 'none';
            successMessage.style.display = 'block';
            
            // スクロールして成功メッセージを表示
            successMessage.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            
            // ローカルストレージに保存（開発用）
            localStorage.setItem('subscribedEmail', email);
            localStorage.setItem('subscriptionDate', new Date().toISOString());
            
            // Google Analytics や他の分析ツールでのトラッキング
            // trackSubscription(email);
            
        }, 1500); // 1.5秒後に成功表示
    }
    
    // 分析用のトラッキング関数（例）
    function trackSubscription(email) {
        // Google Analytics の場合
        if (typeof gtag !== 'undefined') {
            gtag('event', 'subscription', {
                'event_category': 'newsletter',
                'event_label': 'email_signup',
                'value': 1
            });
        }
        
        // Facebook Pixel の場合
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Subscribe', {
                email: email
            });
        }
        
        console.log('メール登録をトラッキング:', email);
    }
    
    // ページ読み込み時の処理
    function initPage() {
        // 既に登録済みかチェック
        const subscribedEmail = localStorage.getItem('subscribedEmail');
        if (subscribedEmail) {
            signupForm.style.display = 'none';
            successMessage.style.display = 'block';
            
            // 登録済みメッセージを更新
            const successTitle = successMessage.querySelector('h4');
            const successText = successMessage.querySelector('p');
            successTitle.textContent = '✅ 登録済み';
            successText.innerHTML = `${subscribedEmail} で登録済みです。<br>引き続きメールマガジンをお楽しみください。`;
        }
        
        // スムーススクロール用のイベントリスナー追加
        addSmoothScrolling();
        
        // パフォーマンス測定
        measurePagePerformance();
    }
    
    // スムーススクロール機能
    function addSmoothScrolling() {
        const links = document.querySelectorAll('a[href^="#"]');
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    // ページパフォーマンス測定
    function measurePagePerformance() {
        if ('performance' in window) {
            window.addEventListener('load', function() {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                    console.log(`ページ読み込み時間: ${loadTime}ms`);
                    
                    // パフォーマンスデータを分析ツールに送信
                    // sendPerformanceData(loadTime);
                }, 0);
            });
        }
    }
    
    // 入力フィールドのリアルタイムバリデーション
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        if (email && !isValidEmail(email)) {
            this.style.borderColor = '#ffc107';
        } else {
            this.style.borderColor = '#e1e5e9';
        }
    });
    
    // フォーカス時のアニメーション
    emailInput.addEventListener('focus', function() {
        this.style.transform = 'scale(1.02)';
        this.style.transition = 'transform 0.2s ease';
    });
    
    emailInput.addEventListener('blur', function() {
        this.style.transform = 'scale(1)';
    });
    
    // ページ初期化
    initPage();
    
    // セキュリティ: XSS攻撃防止のため、入力値をサニタイズ
    function sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }
});