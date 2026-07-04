import os
import pickle
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Headless mode for plotting
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_curve, auc

# Import ML algorithms
from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from xgboost import XGBClassifier

# Ensure directories exist
os.makedirs('datasets', exist_ok=True)
os.makedirs('scalers', exist_ok=True)
os.makedirs('../static/ml_plots', exist_ok=True)

def generate_synthetic_heart_data(num_samples=500):
    np.random.seed(42)
    age = np.random.randint(29, 78, num_samples)
    sex = np.random.binomial(1, 0.68, num_samples)
    cp = np.random.choice([0, 1, 2, 3], num_samples, p=[0.48, 0.16, 0.28, 0.08])
    trestbps = np.random.randint(94, 200, num_samples)
    chol = np.random.randint(126, 410, num_samples)
    fbs = np.random.binomial(1, 0.15, num_samples)
    restecg = np.random.choice([0, 1, 2], num_samples, p=[0.49, 0.49, 0.02])
    thalach = np.random.randint(71, 202, num_samples)
    exang = np.random.binomial(1, 0.33, num_samples)
    
    # Simple risk score to determine target (disease risk)
    risk_score = (
        (age > 55) * 1.5 + 
        (sex == 1) * 1.0 + 
        (cp > 0) * 2.0 + 
        (trestbps > 140) * 1.2 + 
        (chol > 240) * 1.0 + 
        (fbs == 1) * 0.5 + 
        (thalach < 130) * 1.5 + 
        (exang == 1) * 2.0 +
        np.random.normal(0, 1.5, num_samples)
    )
    target = (risk_score > 4.5).astype(int)
    
    df = pd.DataFrame({
        'age': age, 'sex': sex, 'cp': cp, 'trestbps': trestbps, 'chol': chol,
        'fbs': fbs, 'restecg': restecg, 'thalach': thalach, 'exang': exang, 'target': target
    })
    df.to_csv('datasets/heart_disease.csv', index=False)
    print("Generated synthetic heart disease dataset.")
    return df

def generate_synthetic_diabetes_data(num_samples=600):
    np.random.seed(43)
    pregnancies = np.random.randint(0, 15, num_samples)
    glucose = np.random.randint(44, 199, num_samples)
    blood_pressure = np.random.randint(24, 122, num_samples)
    skin_thickness = np.random.randint(0, 60, num_samples)
    insulin = np.random.randint(0, 400, num_samples)
    bmi = np.random.uniform(18.2, 57.3, num_samples)
    pedigree = np.random.uniform(0.08, 2.3, num_samples)
    age = np.random.randint(21, 81, num_samples)
    
    risk_score = (
        pregnancies * 0.2 + 
        (glucose > 125) * 3.5 + 
        (blood_pressure > 90) * 1.0 + 
        (bmi > 28) * 2.5 + 
        pedigree * 2.0 + 
        (age > 45) * 1.2 + 
        np.random.normal(0, 1.8, num_samples)
    )
    outcome = (risk_score > 6.0).astype(int)
    
    df = pd.DataFrame({
        'pregnancies': pregnancies, 'glucose': glucose, 'blood_pressure': blood_pressure,
        'skin_thickness': skin_thickness, 'insulin': insulin, 'bmi': bmi,
        'pedigree': pedigree, 'age': age, 'outcome': outcome
    })
    df.to_csv('datasets/diabetes.csv', index=False)
    print("Generated synthetic diabetes dataset.")
    return df

def generate_synthetic_liver_data(num_samples=550):
    np.random.seed(44)
    age = np.random.randint(4, 90, num_samples)
    gender = np.random.binomial(1, 0.75, num_samples)  # 1=Male, 0=Female
    total_bilirubin = np.random.uniform(0.4, 25.0, num_samples)
    direct_bilirubin = np.random.uniform(0.1, 10.0, num_samples)
    alk_phos = np.random.randint(63, 1500, num_samples)
    sgpt = np.random.randint(10, 1200, num_samples)
    sgot = np.random.randint(10, 2000, num_samples)
    total_proteins = np.random.uniform(2.7, 9.6, num_samples)
    albumin = np.random.uniform(0.9, 5.5, num_samples)
    
    risk_score = (
        (age > 40) * 0.8 +
        (total_bilirubin > 1.2) * 2.5 +
        (direct_bilirubin > 0.4) * 2.0 +
        (alk_phos > 250) * 1.5 +
        (sgpt > 50) * 2.2 +
        (sgot > 50) * 2.2 +
        (albumin < 3.0) * 1.8 +
        np.random.normal(0, 1.5, num_samples)
    )
    # Output: 1 for disease, 0 for no disease (the Kaggle ILPD uses 1 and 2, but 1/0 is easier for binary models)
    outcome = (risk_score > 4.5).astype(int)
    
    df = pd.DataFrame({
        'age': age, 'gender': gender, 'total_bilirubin': total_bilirubin,
        'direct_bilirubin': direct_bilirubin, 'alkaline_phosphotase': alk_phos,
        'sgpt': sgpt, 'sgot': sgot, 'total_proteins': total_proteins,
        'albumin': albumin, 'outcome': outcome
    })
    df.to_csv('datasets/liver_disease.csv', index=False)
    print("Generated synthetic liver disease dataset.")
    return df

def train_and_evaluate(df, target_col, model_name_prefix):
    X = df.drop(columns=[target_col])
    y = df[target_col]
    
    # Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Feature Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Save Scaler
    scaler_path = f'scalers/{model_name_prefix}_scaler.pkl'
    with open(scaler_path, 'wb') as f:
        pickle.dump(scaler, f)
    
    # Define models
    models = {
        'RandomForest': RandomForestClassifier(n_estimators=100, random_state=42),
        'KNN': KNeighborsClassifier(n_neighbors=5),
        'XGBoost': XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42)
    }
    
    best_acc = 0
    best_model = None
    best_model_name = ""
    results = {}
    
    for name, model in models.items():
        # Train model
        model.fit(X_train_scaled, y_train)
        
        # Predict
        y_pred = model.predict(X_test_scaled)
        y_prob = model.predict_proba(X_test_scaled)[:, 1] if hasattr(model, "predict_proba") else y_pred
        
        # Metrics
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        
        results[name] = {
            'Accuracy': acc,
            'Precision': prec,
            'Recall': rec,
            'F1-Score': f1,
            'model': model,
            'y_pred': y_pred,
            'y_prob': y_prob
        }
        
        print(f"[{model_name_prefix}] {name} - Accuracy: {acc:.4f}, Precision: {prec:.4f}, Recall: {rec:.4f}, F1: {f1:.4f}")
        
        if acc > best_acc:
            best_acc = acc
            best_model = model
            best_model_name = name
            
    # Save best model
    model_path = f'{model_name_prefix}_model.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(best_model, f)
        
    print(f"Saved best model ({best_model_name}) for {model_name_prefix} prediction.")
    
    # Generate Plots using the best model
    best_results = results[best_model_name]
    y_pred = best_results['y_pred']
    y_prob = best_results['y_prob']
    
    # 1. Confusion Matrix Plot
    plt.figure(figsize=(5, 4))
    cm = confusion_matrix(y_test, y_pred)
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=['Low Risk', 'High Risk'], yticklabels=['Low Risk', 'High Risk'])
    plt.title(f'{model_name_prefix.capitalize()} Disease - Confusion Matrix\n({best_model_name} Acc: {best_acc:.2f})')
    plt.ylabel('Actual')
    plt.xlabel('Predicted')
    plt.tight_layout()
    plt.savefig(f'../static/ml_plots/{model_name_prefix}_confusion_matrix.png')
    plt.close()
    
    # 2. ROC Curve Plot
    plt.figure(figsize=(5, 4))
    fpr, tpr, _ = roc_curve(y_test, y_prob)
    roc_auc = auc(fpr, tpr)
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (area = {roc_auc:.2f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate')
    plt.ylabel('True Positive Rate')
    plt.title(f'{model_name_prefix.capitalize()} Disease - ROC Curve\n({best_model_name})')
    plt.legend(loc="lower right")
    plt.tight_layout()
    plt.savefig(f'../static/ml_plots/{model_name_prefix}_roc_curve.png')
    plt.close()
    
    # Save a comparison summary for dashboard analytics
    summary_df = pd.DataFrame({
        'Metric': ['Accuracy', 'Precision', 'Recall', 'F1-Score'],
        'RandomForest': [results['RandomForest']['Accuracy'], results['RandomForest']['Precision'], results['RandomForest']['Recall'], results['RandomForest']['F1-Score']],
        'KNN': [results['KNN']['Accuracy'], results['KNN']['Precision'], results['KNN']['Recall'], results['KNN']['F1-Score']],
        'XGBoost': [results['XGBoost']['Accuracy'], results['XGBoost']['Precision'], results['XGBoost']['Recall'], results['XGBoost']['F1-Score']]
    })
    summary_df.to_csv(f'datasets/{model_name_prefix}_metrics_summary.csv', index=False)

def main():
    print("Starting ML Model Training Pipeline...")
    
    # Heart Disease Model
    heart_df = generate_synthetic_heart_data()
    train_and_evaluate(heart_df, 'target', 'heart')
    
    # Diabetes Model
    diabetes_df = generate_synthetic_diabetes_data()
    train_and_evaluate(diabetes_df, 'outcome', 'diabetes')
    
    # Liver Disease Model
    liver_df = generate_synthetic_liver_data()
    train_and_evaluate(liver_df, 'outcome', 'liver')
    
    print("ML Pipeline completed successfully!")

if __name__ == '__main__':
    main()
