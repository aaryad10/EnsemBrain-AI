"""
Medical Report Generator for EnsemBrain
Generates professional PDF reports for brain tumor analysis
"""

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from datetime import datetime
from pathlib import Path
import base64
import io
from PIL import Image as PILImage
import numpy as np

class ReportGenerator:
    def __init__(self):
        self.page_width, self.page_height = A4
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()
    
    def _setup_custom_styles(self):
        """Setup custom paragraph styles for the report"""
        # Title style
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#2563eb'),
            spaceAfter=30,
            alignment=1,
            fontName='Helvetica-Bold'
        ))
        
        # Section header
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=14,
            textColor=colors.HexColor('#1e40af'),
            spaceAfter=12,
            spaceBefore=15,
            fontName='Helvetica-Bold',
            borderWidth=1,
            borderColor=colors.HexColor('#2563eb'),
            borderPadding=5,
            backColor=colors.HexColor('#eff6ff')
        ))
        
        # Result style
        self.styles.add(ParagraphStyle(
            name='ResultText',
            parent=self.styles['Normal'],
            fontSize=11,
            textColor=colors.HexColor('#374151'),
            spaceAfter=8,
            fontName='Helvetica'
        ))
        
        # Important note style
        self.styles.add(ParagraphStyle(
            name='ImportantNote',
            parent=self.styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#dc2626'),
            spaceAfter=10,
            fontName='Helvetica-Bold',
            backColor=colors.HexColor('#fef2f2'),
            borderWidth=1,
            borderColor=colors.HexColor('#dc2626'),
            borderPadding=8
        ))

    def _create_header_footer(self, canvas, doc):
        """Create header and footer for each page"""
        canvas.saveState()
        
        # Header
        canvas.setFillColor(colors.HexColor('#2563eb'))
        canvas.rect(0, self.page_height - 80, self.page_width, 80, fill=True, stroke=False)
        
        canvas.setFillColor(colors.white)
        canvas.setFont('Helvetica-Bold', 20)
        canvas.drawString(40, self.page_height - 50, "EnsemBrain")
        
        canvas.setFont('Helvetica', 10)
        canvas.drawString(40, self.page_height - 65, "AI-Powered Brain Tumor Analysis")
        
        # Footer
        canvas.setFillColor(colors.HexColor('#6b7280'))
        canvas.setFont('Helvetica', 8)
        canvas.drawString(40, 30, f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}")
        canvas.drawRightString(self.page_width - 40, 30, f"Page {doc.page}")
        
        canvas.setStrokeColor(colors.HexColor('#e5e7eb'))
        canvas.setLineWidth(0.5)
        canvas.line(40, 45, self.page_width - 40, 45)
        
        canvas.restoreState()

    def generate_report(self, output_path, patient_data, analysis_results):
        """Generate complete medical report"""
        try:
            doc = SimpleDocTemplate(
                output_path,
                pagesize=A4,
                rightMargin=40,
                leftMargin=40,
                topMargin=100,
                bottomMargin=60
            )
            
            story = []
            
            # Title
            story.append(Paragraph("BRAIN TUMOR ANALYSIS REPORT", self.styles['CustomTitle']))
            story.append(Spacer(1, 20))
            
            # Symptom Assessment Section
            story.append(Paragraph("SYMPTOM ASSESSMENT", self.styles['SectionHeader']))
            symptom_fusion = analysis_results.get('symptom_fusion', {})
            symptoms_table = self._create_symptoms_table(symptom_fusion)
            story.append(symptoms_table)
            story.append(Spacer(1, 15))

            # Fusion Analysis Section (only if symptoms were provided)
            if symptom_fusion and symptom_fusion.get("enabled"):
                story.append(Paragraph("AI FUSION ANALYSIS", self.styles['SectionHeader']))
                fusion_section = self._create_fusion_analysis_section(symptom_fusion)
                story.append(fusion_section)
                story.append(Spacer(1, 15))

            # Patient Information
            story.append(Paragraph("PATIENT INFORMATION", self.styles['SectionHeader']))
            patient_info = self._create_patient_info_table(patient_data)
            story.append(patient_info)
            story.append(Spacer(1, 15))
            
            # Analysis Results
            story.append(Paragraph("ANALYSIS RESULTS", self.styles['SectionHeader']))
            results_table = self._create_results_table(analysis_results)
            story.append(results_table)
            story.append(Spacer(1, 15))
            
            # Tumor Characteristics
            story.append(Paragraph("TUMOR CHARACTERISTICS", self.styles['SectionHeader']))
            characteristics = self._create_characteristics_section(analysis_results)
            story.append(characteristics)
            story.append(Spacer(1, 15))
            
            # Visual Analysis
            story.append(Paragraph("VISUAL ANALYSIS", self.styles['SectionHeader']))
            if 'heatmap' in analysis_results and 'segmentation' in analysis_results:
                images_table = self._create_images_table(analysis_results)
                story.append(images_table)
            else:
                story.append(Paragraph("Visual analysis images not available", self.styles['ResultText']))
            story.append(Spacer(1, 15))
            
            # Clinical Notes
            story.append(Paragraph("CLINICAL NOTES", self.styles['SectionHeader']))
            notes = self._create_clinical_notes(patient_data, analysis_results)
            story.append(notes)
            story.append(Spacer(1, 15))
            
            # AI Guidance
            story.append(Paragraph("AI GUIDANCE & RECOMMENDATIONS", self.styles['SectionHeader']))
            guidance = self._create_ai_guidance(patient_data, analysis_results)
            story.append(guidance)
            story.append(Spacer(1, 15))
            
            # Disclaimer
            disclaimer = Paragraph(
                "<b>IMPORTANT DISCLAIMER:</b> This report is generated by an AI system and should be used "
                "as a supplementary diagnostic tool only. Final diagnosis and treatment decisions must be "
                "made by qualified medical professionals after thorough clinical evaluation.",
                self.styles['ImportantNote']
            )
            story.append(disclaimer)
            story.append(Spacer(1, 20))
            
            # Signature
            signature_table = self._create_signature_section()
            story.append(signature_table)
            
            doc.build(story, onFirstPage=self._create_header_footer, onLaterPages=self._create_header_footer)
            
            logger.info(f"✅ Report successfully generated: {output_path}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Report generation failed: {str(e)}")
            import traceback
            traceback.print_exc()
            raise

    def _create_patient_info_table(self, patient_data):
        """Create patient information table"""
        # Safely get values with defaults
        name = patient_data.get('name', 'N/A')
        age = patient_data.get('age', 'N/A')
        gender = patient_data.get('gender', 'N/A')
        phone = patient_data.get('phone', 'N/A')
        location = patient_data.get('location', 'N/A')
        report_id = patient_data.get('report_id', 'N/A')
        scan_date = patient_data.get('scan_date', datetime.now().strftime('%B %d, %Y'))
        
        data = [
            ['Patient Name:', str(name), 'Age:', f"{age} years" if age != 'N/A' else 'N/A'],
            ['Gender:', str(gender), 'Phone:', str(phone)],
            ['Location:', str(location), 'Report Date:', datetime.now().strftime('%B %d, %Y')],
            ['Report ID:', str(report_id), 'Scan Date:', str(scan_date)]
        ]
        
        table = Table(data, colWidths=[100, 150, 100, 150])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f3f4f6')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#1f2937')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db'))
        ]))
        return table

    def _create_results_table(self, results):
        """Create analysis results table"""
        predicted_class = results.get('predicted_class', 'Unknown')
        confidence = float(results.get('confidence', 0)) * 100
        
        if confidence >= 90:
            confidence_text = "Very High Confidence"
        elif confidence >= 75:
            confidence_text = "High Confidence"
        elif confidence >= 60:
            confidence_text = "Moderate Confidence"
        else:
            confidence_text = "Low Confidence - Further Testing Recommended"
        
        data = [
            ['Parameter', 'Result', 'Interpretation'],
            ['Tumor Type', predicted_class.replace('_', ' ').title(), self._get_tumor_description(predicted_class)],
            ['Confidence', f"{confidence:.2f}%", confidence_text],
            ['Method', 'Ensemble Deep Learning', 'EfficientNet + ResNet'],
        ]
        
        table = Table(data, colWidths=[120, 150, 230])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2563eb')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 10),
            ('BACKGROUND', (0, 1), (-1, -1), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))
        return table

    def _create_characteristics_section(self, results):
        """Create tumor characteristics table"""
        tumor_metrics = results.get('tumor_metrics', {})
        
        # Safely get metrics with defaults
        area = float(tumor_metrics.get('area', 0))
        volume = float(tumor_metrics.get('volume', 0))
        max_diameter = float(tumor_metrics.get('max_diameter', 0))
        perimeter = float(tumor_metrics.get('perimeter', 0))
        complexity = float(tumor_metrics.get('complexity', 0))
        coverage = float(tumor_metrics.get('coverage_percent', 0))
        
        data = [
            ['Measurement', 'Value', 'Unit'],
            ['Tumor Area', f"{area:.2f}", 'pixels²'],
            ['Volume (estimated)', f"{volume:.2f}", 'mm³'],
            ['Max Diameter', f"{max_diameter:.2f}", 'pixels'],
            ['Perimeter', f"{perimeter:.2f}", 'pixels'],
            ['Complexity', f"{complexity:.2f}", 'ratio'],
            ['Coverage', f"{coverage:.2f}", '%'],
        ]
        
        table = Table(data, colWidths=[180, 180, 140])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 10),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#eff6ff')),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#93c5fd')),
        ]))
        return table

    def _create_images_table(self, results):
        """Create table with images"""
        try:
            heatmap_img = self._base64_to_image(results['heatmap'])
            segmentation_img = self._base64_to_image(results['segmentation'])
            
            data = [
                ['Grad-CAM Heatmap', 'Tumor Segmentation'],
                [heatmap_img, segmentation_img],
                ['Classification attention map', 'Precise tumor boundaries']
            ]
            
            table = Table(data, colWidths=[250, 250])
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7c3aed')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('FONTSIZE', (0, 2), (-1, 2), 9),
                ('PADDING', (0, 0), (-1, -1), 10),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
            ]))
            return table
        except Exception as e:
            logger.error(f"Error creating images table: {e}")
            return Paragraph("Images could not be loaded", self.styles['ResultText'])

    def _base64_to_image(self, base64_string, width=220, height=220):
        """Convert base64 to image"""
        try:
            # Handle data URL format
            if ',' in base64_string:
                base64_string = base64_string.split(',')[1]
            
            img_data = base64.b64decode(base64_string)
            img = PILImage.open(io.BytesIO(img_data))
            
            buffer = io.BytesIO()
            img.save(buffer, format='PNG')
            buffer.seek(0)
            
            return Image(buffer, width=width, height=height)
        except Exception as e:
            logger.error(f"Error converting image: {e}")
            return Paragraph("Image unavailable", self.styles['Normal'])

    def _create_clinical_notes(self, patient_data, results):
        """Generate clinical notes"""
        predicted_class = results.get('predicted_class', 'unknown')
        confidence = float(results.get('confidence', 0)) * 100
        
        # Safely get patient data
        age = patient_data.get('age', '0')
        try:
            age = int(age) if age != 'N/A' else 0
        except:
            age = 0
            
        gender = patient_data.get('gender', 'Unknown')
        
        notes_text = f"<b>Clinical Interpretation:</b><br/>The MRI scan analysis identified <b>{predicted_class.replace('_', ' ')}</b> with {confidence:.1f}% confidence.<br/><br/>"
        
        if predicted_class != 'no_tumor':
            notes_text += f"{self._get_detailed_notes(predicted_class, age, gender)}"
        else:
            notes_text += "No significant tumor detected. Regular monitoring recommended."
        
        return Paragraph(notes_text, self.styles['ResultText'])

    def _create_ai_guidance(self, patient_data, results):
        """Create AI guidance"""
        age_str = patient_data.get('age', '0')
        try:
            age = int(age_str) if age_str != 'N/A' else 0
        except:
            age = 0
            
        gender = patient_data.get('gender', 'Unknown')
        
        guidance_text = "<b>Personalized Guidance:</b><br/><br/>"
        
        if age < 18 and age > 0:
            guidance_text += "<b>Pediatric Considerations:</b><br/>• Consult pediatric neurologist<br/>• Family support services<br/><br/>"
        elif age > 65:
            guidance_text += "<b>Geriatric Considerations:</b><br/>• Age-appropriate treatment<br/>• Quality of life focus<br/><br/>"
        
        guidance_text += "<b>Next Steps:</b><br/>• Neurologist consultation<br/>• Additional imaging if needed<br/>• Regular monitoring<br/>"
        
        return Paragraph(guidance_text, self.styles['ResultText'])

    def _create_signature_section(self):
        """Create signature section"""
        data = [
            ['', '', ''],
            ['_______________________', '_______________________', '_______________________'],
            ['<b>AI Analysis System</b>', '<b>Reviewed By</b>', '<b>Authorized By</b>'],
            ['EnsemBrain AI', 'Medical Professional', 'Team EnsemBrain'],
            [datetime.now().strftime('%B %d, %Y'), '________________', '________________'],
        ]
        
        table = Table(data, colWidths=[166, 166, 166])
        table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('FONTNAME', (0, 2), (-1, 3), 'Helvetica-Bold'),
            ('TEXTCOLOR', (0, 2), (-1, 3), colors.HexColor('#2563eb')),
            ('LINEABOVE', (0, 1), (-1, 1), 1, colors.black),
        ]))
        return table

    def _get_tumor_description(self, tumor_type):
        """Get tumor description"""
        descriptions = {
            'glioma': 'Glial cell tumor, needs urgent evaluation',
            'meningioma': 'Meninges tumor, often benign',
            'pituitary': 'Pituitary gland tumor',
            'pituitary_tumor': 'Pituitary gland tumor',
            'no_tumor': 'No significant tumor detected'
        }
        return descriptions.get(tumor_type, 'Requires evaluation')

    def _get_detailed_notes(self, tumor_type, age, gender):
        """Get detailed notes"""
        notes = {
            'glioma': "Requires neurosurgical consultation. Biopsy for grading recommended. Treatment may include surgery, radiation, chemotherapy.",
            'meningioma': "Often benign. Evaluation for size and location needed. More common in females. Regular MRI monitoring.",
            'pituitary': "Hormonal evaluation essential. Visual field testing recommended. Endocrinology consultation advised.",
            'pituitary_tumor': "Hormonal evaluation essential. Visual field testing recommended. Endocrinology consultation advised.",
        }
        return notes.get(tumor_type, "Comprehensive evaluation needed.")
    
    def _create_symptoms_table(self, symptom_fusion):
        if not symptom_fusion or not symptom_fusion.get("enabled"):
            data = [
                ['Symptom Assessment', 'Status'],
                ['Symptoms Reported', 'None - Analysis based on MRI only']
            ]
            table = Table(data, colWidths=[300, 200])
        else:
            detected = symptom_fusion.get("detected_symptoms", [])
            data = [
                ['Symptom', 'Severity', 'Correlation Strength']
            ]
            for symptom in detected:
                data.append([
                    symptom['symptom'],
                    symptom['severity'].upper(),
                    f"{symptom.get('correlation_strength', 0)*100:.1f}%"
                ])
            
            table = Table(data, colWidths=[200, 100, 200])
        
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7c3aed')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 10),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f3e8ff')),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c4b5fd')),
        ]))
        return table
    
    def _create_fusion_analysis_section(self, symptom_fusion):
        if not symptom_fusion or not symptom_fusion.get("enabled"):
            return Paragraph(
                "No symptom fusion performed - analysis based solely on MRI scan.",
                self.styles['ResultText']
            )
        
        fusion_text = f"<b>Symptom-MRI Fusion Analysis:</b><br/><br/>"
        fusion_text += f"<b>Agreement Level:</b> {symptom_fusion.get('agreement_level', 'N/A').upper()}<br/>"
        fusion_text += f"<b>Final Confidence:</b> {symptom_fusion.get('final_confidence', 0)*100:.1f}%<br/><br/>"
        
        fusion_text += f"<b>Analysis Weights:</b><br/>"
        weights = symptom_fusion.get('weights', {})
        fusion_text += f"• MRI Weight: {weights.get('image_weight', 'N/A')}<br/>"
        fusion_text += f"• Symptom Weight: {weights.get('symptom_weight', 'N/A')}<br/><br/>"
        
        fusion_text += f"<b>Explanation:</b><br/>{symptom_fusion.get('fusion_explanation', 'N/A')}<br/><br/>"
        
        if symptom_fusion.get('risk_factors'):
            fusion_text += f"<b>Additional Risk Factors:</b><br/>"
            for factor in symptom_fusion['risk_factors']:
                fusion_text += f"• {factor}<br/>"
        
        return Paragraph(fusion_text, self.styles['ResultText'])

# Add logger import at top if not present
import logging
logger = logging.getLogger(__name__)