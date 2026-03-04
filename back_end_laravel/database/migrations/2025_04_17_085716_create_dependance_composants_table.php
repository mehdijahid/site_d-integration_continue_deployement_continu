<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('dependance_composants', function (Blueprint $table) {
            $table->id();
            $table->string('type_dependance')->nullable();
            $table->string('environnement')->nullable();
            $table->string('bibliotheque')->nullable();
            $table->string('version')->nullable();
            $table->string('objectif')->nullable();
            $table->string('license')->nullable();
            $table->foreignId('composant_id')->nullable()->constrained('composants')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dependance_composants');
    }
};
