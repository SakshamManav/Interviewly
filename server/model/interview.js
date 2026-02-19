const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
	interviewerId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true
	},
	candidateId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true
	},
	roomId: {
		type: String,
		required: true
	},
	scheduledAt: {
		type: Date,
		required: true
	},
	joinedAt: {
		type: Date,
		default: null
	},
	completedAt: {
		type: Date,
		default: null
	},
	maxDuration: {
		type: Number,
		default: 120 // 2 hours in minutes
	},
	expiryGracePeriod: {
		type: Number,
		default: 30 // 30 minutes after scheduled time
	},
	status: {
		type: String,
		enum: ['scheduled', 'ongoing', 'completed', 'expired'],
		default: 'scheduled',
		required: true
	}, 
	codeSnapshot:{
		type:String,
		default : "",
	},
	codeLanguage:{
		type:String,
		default:"javascript",
	},
	notes:[
		{
			text:{type:String, required:true},
			timestamp:{type:Date, default:Date.now},
		}
	]
}, { timestamps: true });

// Method to check if interview should be marked as expired
interviewSchema.methods.shouldBeExpired = function() {
	if (this.status === 'completed') return false;
	if (this.status === 'ongoing') return false;
	
	const now = new Date();
	const scheduledTime = new Date(this.scheduledAt);
	const expiryTime = new Date(scheduledTime.getTime() + this.expiryGracePeriod * 60000);
	
	return now > expiryTime;
};

// Method to check if ongoing interview exceeded max duration
interviewSchema.methods.shouldAutoComplete = function() {
	if (this.status !== 'ongoing') return false;
	if (!this.joinedAt) return false;
	
	const now = new Date();
	const joinedTime = new Date(this.joinedAt);
	const maxEndTime = new Date(joinedTime.getTime() + this.maxDuration * 60000);
	
	return now > maxEndTime;
};

module.exports = mongoose.model('Interview', interviewSchema);