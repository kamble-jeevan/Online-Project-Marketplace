const Certificate = require('../models/Certificate');

exports.getCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find({ user: req.user.id });
        res.json({ success: true, data: certificates });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id);
        if (!certificate) {
            return res.status(404).json({ success: false, message: 'Certificate not found' });
        }
        res.json({ success: true, data: certificate });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.createCertificate = async (req, res) => {
    try {
        req.body.user = req.user.id;
        const certificate = await Certificate.create(req.body);
        res.status(201).json({ success: true, data: certificate });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.downloadCertificate = async (req, res) => {
    try {
        res.json({ success: true, message: 'Download started' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.verifyCertificate = async (req, res) => {
    try {
        const { code } = req.params;
        const certificate = await Certificate.findOne({ verificationCode: code });
        
        if (!certificate) {
            return res.status(404).json({ success: false, message: 'Certificate not found' });
        }
        
        res.json({ success: true, data: certificate });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findByIdAndDelete(req.params.id);
        if (!certificate) {
            return res.status(404).json({ success: false, message: 'Certificate not found' });
        }
        res.json({ success: true, message: 'Certificate deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getCertificateStats = async (req, res) => {
    try {
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}; 