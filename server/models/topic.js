const mongoose = require('mongoose');
const { Schema } = mongoose;

var topicSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Enter a name for the topic'],
    trim: true,
    minlength: [3, 'The name must have at least 3 characters'],
    maxlength: [100, 'The name can have up to 100 characters'],
  },
});
module.exports = mongoose.model('Topic', topicSchema);
