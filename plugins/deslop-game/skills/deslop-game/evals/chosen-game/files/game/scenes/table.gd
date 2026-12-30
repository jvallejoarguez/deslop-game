extends Node2D
# The lantern is the timer of each argument.
@export var lantern_seconds := 90.0
func _ready():
	$Warning.text = "This will delete your save."
	$Bill.text = "Split the bill"
