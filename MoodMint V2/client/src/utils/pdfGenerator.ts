import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

interface ReportData {
    streamTitle: string;
    date: string;
    duration: string;
    metrics: {
        uniqueViewers: number;
        peakViewers: number;
        avgViewers: number;
        followers: number;
        subs: number;
        rating: number; // 0-10
        engagementBoost: number; // Percentage
    };
    moods: {
        type: string;
        peak: number;
        timesFilled: number;
        contribution: number;
        color: string;
    }[];
    topEmotes: { name: string; count: number }[];
    predictions: {
        type: string;
        question: string;
        participation: string;
        winner: string;
        payout: string;
    }[];
    chartElementId: string; // ID of the DOM element to capture
}

export const generatePostStreamReport = async (data: ReportData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // --- DARK MODE BACKGROUND ---
    doc.setFillColor(15, 23, 42); // Slate-950
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // --- HEADER ---
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("MoodMint Post-Stream Report", 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(`${data.date} | ${data.duration} | ${data.streamTitle}`, 14, 28);

    doc.setDrawColor(52, 211, 153); // Mint-400
    doc.line(14, 32, pageWidth - 14, 32);

    // --- KPI GRID (Top Row) ---
    const startY = 45;
    const boxWidth = 40;
    const boxHeight = 25;
    const gap = 5;
    const kpis = [
        { label: "Unique Viewers", value: data.metrics.uniqueViewers.toString(), color: [59, 130, 246] },
        { label: "Stream Rating", value: `${data.metrics.rating}/10`, color: [16, 185, 129] },
        { label: "Engagement", value: `+${data.metrics.engagementBoost}%`, color: [245, 158, 11] }, // Amber
        { label: "Peak Viewers", value: data.metrics.peakViewers.toString(), color: [236, 72, 153] } // Pink
    ];

    kpis.forEach((kpi, i) => {
        const x = 14 + (i * (boxWidth + gap));

        // Card Background
        doc.setFillColor(30, 41, 59); // Slate-800
        doc.roundedRect(x, startY, boxWidth, boxHeight, 3, 3, 'F');

        // Label
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(kpi.label.toUpperCase(), x + boxWidth / 2, startY + 8, { align: 'center' });

        // Value
        doc.setFontSize(14);
        doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
        doc.setFont("helvetica", "bold");
        doc.text(kpi.value, x + boxWidth / 2, startY + 18, { align: 'center' });
    });

    // --- MOOD METER SUMMARY (Middle) ---
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text("Mood Meter Summary", 14, 85);

    autoTable(doc, {
        startY: 90,
        head: [['Mood Type', 'Peak Level', 'Times Filled', 'Contribution']],
        body: data.moods.map(m => [m.type, `${m.peak}/10`, `${m.timesFilled}x`, `${m.contribution}%`]),
        theme: 'grid',
        styles: {
            fillColor: [30, 41, 59],
            textColor: [255, 255, 255],
            lineColor: [51, 65, 85],
            lineWidth: 0.1
        },
        headStyles: { fillColor: [15, 23, 42], textColor: [16, 185, 129], fontStyle: 'bold' },
        columnStyles: {
            0: { fontStyle: 'bold' } // Mood Type bold
        }
    });

    // --- PREDICTION HIGHLIGHTS ---
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text("Best Moments (Predictions)", 14, finalY);

    autoTable(doc, {
        startY: finalY + 5,
        head: [['Type', 'Question', 'Winner', 'Payout']],
        body: data.predictions.map(p => [p.type, p.question, p.winner, p.payout]),
        theme: 'grid',
        styles: { fillColor: [30, 41, 59], textColor: [200, 200, 200] },
        headStyles: { fillColor: [15, 23, 42], textColor: [245, 158, 11] }
    });

    // --- CHART CAPTURE (Bottom) ---
    const chartY = (doc as any).lastAutoTable.finalY + 15;
    doc.text("Sentiment Wave (Session)", 14, chartY);

    try {
        const chartEl = document.getElementById(data.chartElementId);
        if (chartEl) {
            const canvas = await html2canvas(chartEl, {
                backgroundColor: null, // Transparent capture
                scale: 2 // High res
            });
            const imgData = canvas.toDataURL('image/png');

            // Calc aspect ratio to fit page width
            const imgProps = (doc as any).getImageProperties(imgData);
            const pdfWidth = pageWidth - 28;
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            doc.addImage(imgData, 'PNG', 14, chartY + 5, pdfWidth, pdfHeight);
        } else {
            doc.setFontSize(10);
            doc.setTextColor(255, 0, 0);
            doc.text("[Graph could not be captured - Element not found]", 14, chartY + 10);
        }
    } catch (e) {
        console.error("PDF Graph Error:", e);
    }

    // --- FOOTER ---
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text("Powered by MoodMint Analysis Engine | Support: makizenin893@gmail.com", pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save(`MoodMint_Report_${data.date.replace(/ /g, '_')}.pdf`);
};
